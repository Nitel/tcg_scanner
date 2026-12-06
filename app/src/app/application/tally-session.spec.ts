import { parseCardNumber } from '../domain/card-number';
import { addToTally, EMPTY_TALLY, totalCards, type Tally } from '../domain/tally';
import type { SessionStoragePort } from './ports/session-storage.port';
import { TallySession, type TallySessionState } from './tally-session';

const A = { cardNumber: parseCardNumber('OP18-001')!, language: 'en' as const };

class FakeStorage implements SessionStoragePort {
  saved: Tally | undefined;
  loadFails = false;
  saveFails = false;

  async load(): Promise<Tally | undefined> {
    if (this.loadFails) throw new Error('unreadable');
    return this.saved;
  }

  async save(tally: Tally): Promise<void> {
    if (this.saveFails) throw new Error('full');
    this.saved = tally;
  }

  async clear(): Promise<void> {
    this.saved = undefined;
  }
}

describe('TallySession', () => {
  let storage: FakeStorage;
  let state: TallySessionState;
  let session: TallySession;
  const open = (): TallySession => new TallySession(storage, (next) => (state = next));

  beforeEach(() => {
    storage = new FakeStorage();
    session = open();
  });

  it('finds the cards again after the app was closed', async () => {
    await session.restore();
    await session.add(A);
    await session.add(undefined);

    await open().restore();

    expect(totalCards(state.tally)).toBe(2);
  });

  it('keeps cards counted while loading', async () => {
    storage.saved = addToTally(EMPTY_TALLY, A);

    const restoring = session.restore();
    await session.add(A);
    await restoring;

    expect(state.tally.lines).toEqual([{ ...A, quantity: 2 }]);
    expect(storage.saved).toEqual(state.tally);
  });

  it('never overwrites data it could not read', async () => {
    const saved = addToTally(EMPTY_TALLY, A);
    storage.saved = saved;
    storage.loadFails = true;

    await session.restore();
    await session.add(undefined);

    expect(state.problem).toBe('load-failed');
    expect(storage.saved).toBe(saved);
  });

  it('writes again after an explicit reset', async () => {
    storage.loadFails = true;
    await session.restore();

    await session.reset();
    await session.add(A);

    expect(state.problem).toBeUndefined();
    expect(storage.saved?.lines).toHaveLength(1);
  });

  it('reports a failed save until one succeeds', async () => {
    await session.restore();
    storage.saveFails = true;
    await session.add(A);
    expect(state.problem).toBe('save-failed');

    storage.saveFails = false;
    await session.add(A);

    expect(state.problem).toBeUndefined();
    expect(totalCards(storage.saved!)).toBe(2);
  });

  it('does not bring back cards erased while loading', async () => {
    storage.saved = addToTally(EMPTY_TALLY, A);

    const restoring = session.restore();
    await session.reset();
    await restoring;

    expect(state.tally).toEqual(EMPTY_TALLY);
  });

  it('applies a manual correction and saves it', async () => {
    await session.restore();
    await session.add(A);
    await session.add(A);

    await session.adjust(A.cardNumber, A.language, -1);
    await session.adjustUnreadable(1);

    expect(state.tally.lines).toEqual([{ ...A, quantity: 1 }]);
    expect(state.tally.unreadable).toBe(1);
    expect(storage.saved).toEqual(state.tally);
  });

  it('applies a correction made while loading to the saved tally', async () => {
    storage.saved = addToTally(addToTally(EMPTY_TALLY, A), A);

    const restoring = session.restore();
    await session.adjust(A.cardNumber, A.language, -1);
    await restoring;

    expect(state.tally.lines).toEqual([{ ...A, quantity: 1 }]);
  });
});
