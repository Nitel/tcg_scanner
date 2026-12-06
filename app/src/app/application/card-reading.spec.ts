import type { CountedCard } from '../domain/card-passage';
import { CardReading, type ReadingState } from './card-reading';
import { INITIAL_SCAN_STATE, type ScanState } from './card-scan';
import type { CameraFrame } from './ports/camera-frame';

const IMAGE: CameraFrame = { capturedAt: 0, width: 1, height: 1, pixels: new Uint8ClampedArray(4) };

// Invented texts: a number, and words that tell the language.
const english = (number: string): string => `${number} C\nUp to 1 of your Characters`;
const french = (number: string): string => `${number} C\nJouée votre Personnage`;

describe('CardReading', () => {
  let texts: (string | Error)[];
  let captures: number;
  let state: ReadingState;
  let reading: CardReading;
  let release: (() => void) | undefined;
  let holdOcr: boolean;
  let cards: { card: CountedCard | undefined; attempts: number }[];
  let time: number;

  const scan = (entries: number, cardPresent = true, motion = 1): ScanState => ({
    ...INITIAL_SCAN_STATE,
    calibration: 'done',
    entries,
    exits: cardPresent ? entries - 1 : entries,
    cardPresent,
    observation: { occupancy: 1, coverage: 1, motion },
  });
  /** One attempt for each scan state, the card staying still. */
  const attempts = async (times: number, entries = 1): Promise<void> => {
    for (let i = 0; i < times; i++) await reading.handleScan(scan(entries));
  };
  const counted = (): (string | undefined)[] =>
    cards.map(({ card }) => (card ? `${card.cardNumber} ${card.language ?? '?'}` : undefined));

  beforeEach(() => {
    texts = [];
    captures = 0;
    holdOcr = false;
    release = undefined;
    cards = [];
    time = 0;
    reading = new CardReading(
      {
        captureArea: async () => {
          captures++;
          return IMAGE;
        },
      },
      { zoneFor: () => ({ x: 0, y: 0, width: 1, height: 1 }) },
      {
        recognizeText: async () => {
          if (holdOcr) await new Promise<void>((resolve) => (release = resolve));
          const text = texts.shift() ?? '';
          if (text instanceof Error) throw text;
          return text.split('\n');
        },
      },
      (next) => (state = next),
      (card, attemptCount) => cards.push({ card, attempts: attemptCount }),
      () => time,
    );
  });

  it('counts a still card once its number was read twice, then checks it again after a delay', async () => {
    texts = [english('OP18-001'), english('OP18-001')];

    await attempts(1);
    expect(cards).toEqual([]);
    expect(state.cardNumber).toBeUndefined();
    await attempts(1);

    expect(counted()).toEqual(['OP18-001 en']);
    expect(cards[0]?.attempts).toBe(2);
    expect(state).toMatchObject({ cardNumber: 'OP18-001', language: 'en', attempts: 2 });
    await attempts(1);
    expect(captures).toBe(2);
    texts = [english('OP18-001')];
    time = 300;
    await attempts(1);
    expect(captures).toBe(3);
    expect(counted()).toEqual(['OP18-001 en']);
  });

  it('does not count an isolated misread among good reads', async () => {
    // For instance OP14 read for OP10: it never gets two reads in a row.
    texts = [english('OP18-001'), english('OP14-089'), english('OP18-001'), english('OP18-001')];

    await attempts(4);

    expect(counted()).toEqual(['OP18-001 en']);
  });

  it('counts a card read only once as unreadable when it leaves', async () => {
    texts = [english('OP18-001')];
    await attempts(1);

    await reading.handleScan(scan(1, false));

    expect(counted()).toEqual([undefined]);
  });

  it('counts a card that left unread as unreadable', async () => {
    await attempts(1);
    await reading.handleScan(scan(1, false));
    await reading.handleScan(scan(1, false));

    expect(counted()).toEqual([undefined]);
    expect(cards[0]?.attempts).toBe(1);
  });

  it('corrects look-alike characters and reads the language of a French card', async () => {
    texts = [french('EBO5-017'), french('EBO5-017')];

    await attempts(2);

    expect(counted()).toEqual(['EB05-017 fr']);
  });

  it('keeps reading while the language is unclear, then counts without it', async () => {
    texts = ['OP18-001', 'OP18-001', 'OP18-001'];

    await attempts(2);
    expect(cards).toEqual([]);
    await attempts(1);

    expect(counted()).toEqual(['OP18-001 ?']);
  });

  it('counts a card removed after two reads without a clear language', async () => {
    texts = ['OP18-001', 'OP18-001'];
    await attempts(2);

    await reading.handleScan(scan(1, false));

    expect(counted()).toEqual(['OP18-001 ?']);
    expect(state.cardNumber).toBe('OP18-001');
  });

  it('waits for a card that is still', async () => {
    await reading.handleScan(scan(1, true, 40));
    await reading.handleScan(scan(0, false));

    expect(captures).toBe(0);
  });

  it('counts a card slid over another once read twice', async () => {
    texts = [
      english('OP18-001'),
      english('OP18-001'),
      french('OP18-002'),
      french('OP18-002'),
      french('OP18-002'),
    ];

    for (time = 0; time <= 1200; time += 300) await attempts(1);
    await reading.handleScan(scan(1, false));

    expect(counted()).toEqual(['OP18-001 en', 'OP18-002 fr']);
  });

  it('does not count a passage cut by an interruption or a calibration', async () => {
    await reading.handleScan(scan(1, true, 40));

    await reading.handleScan(INITIAL_SCAN_STATE);

    expect(cards).toEqual([]);
  });

  it('retries until the number is read, ignoring unclear reads', async () => {
    texts = ['blurry', 'OP18-001 OP18-002', english('OP18-001'), english('OP18-001')];

    await attempts(4);

    expect(state).toMatchObject({ cardNumber: 'OP18-001', attempts: 4 });
  });

  it('keeps the number after the card left, until the next card', async () => {
    texts = [english('OP18-001'), english('OP18-001')];
    await attempts(2);

    await reading.handleScan(scan(1, false));
    expect(state.cardNumber).toBe('OP18-001');
    await reading.handleScan(scan(2, true, 40));
    expect(state.cardNumber).toBeUndefined();
  });

  it('runs one attempt at a time and drops the result of a card that left', async () => {
    holdOcr = true;
    texts = [english('OP18-001')];

    const first = reading.handleScan(scan(1));
    await reading.handleScan(scan(1));
    await reading.handleScan(scan(1, false));
    await vi.waitFor(() => expect(release).toBeDefined());
    release!();
    await first;

    expect(captures).toBe(1);
    expect(state.cardNumber).toBeUndefined();
    expect(counted()).toEqual([undefined]);
  });

  it('reports a failing engine and keeps trying', async () => {
    texts = [new Error('no engine'), english('OP18-001'), english('OP18-001')];

    await attempts(1);
    expect(state.failed).toBe(true);
    await attempts(2);

    expect(state).toMatchObject({ cardNumber: 'OP18-001', failed: false });
  });
});
