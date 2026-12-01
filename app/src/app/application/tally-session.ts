import type { CardNumber } from '../domain/card-number';
import { addToTally, EMPTY_TALLY, type Tally } from '../domain/tally';
import type { SessionStoragePort } from './ports/session-storage.port';

export interface TallySessionState {
  readonly tally: Tally;
  /** `load-failed`: nothing is written, so that the saved data is not overwritten. */
  readonly problem: 'load-failed' | 'save-failed' | undefined;
}

export const INITIAL_SESSION_STATE: TallySessionState = { tally: EMPTY_TALLY, problem: undefined };

/** The counted cards, saved after each change so that closing the app loses nothing. */
export class TallySession {
  private state = INITIAL_SESSION_STATE;
  /** Cards counted before the saved tally was loaded. */
  private early: (CardNumber | undefined)[] | undefined = [];
  /** Writes run one after the other, so that the last one wins. */
  private writes: Promise<void> = Promise.resolve();

  constructor(
    private readonly storage: SessionStoragePort,
    private readonly onState: (state: TallySessionState) => void,
  ) {}

  async restore(): Promise<void> {
    let saved: Tally | undefined;
    let problem: TallySessionState['problem'];
    try {
      saved = await this.storage.load();
    } catch {
      problem = 'load-failed';
    }
    const early = this.early;
    // A reset happened while loading: the saved cards are discarded.
    if (!early) return;
    this.early = undefined;
    this.emit({ tally: early.reduce(addToTally, saved ?? EMPTY_TALLY), problem });
    if (early.length > 0) await this.save();
  }

  /** `undefined` adds an unreadable card. */
  add(cardNumber: CardNumber | undefined): Promise<void> {
    this.early?.push(cardNumber);
    this.emit({ ...this.state, tally: addToTally(this.state.tally, cardNumber) });
    return this.early ? Promise.resolve() : this.save();
  }

  /** Erases the saved cards, unreadable data included. */
  reset(): Promise<void> {
    this.early = undefined;
    this.emit(INITIAL_SESSION_STATE);
    return this.write(() => this.storage.clear());
  }

  private save(): Promise<void> {
    if (this.state.problem === 'load-failed') return Promise.resolve();
    const { tally } = this.state;
    return this.write(() => this.storage.save(tally));
  }

  private write(operation: () => Promise<void>): Promise<void> {
    this.writes = this.writes.then(operation).then(
      () => {
        if (this.state.problem) this.emit({ ...this.state, problem: undefined });
      },
      () => this.emit({ ...this.state, problem: 'save-failed' }),
    );
    return this.writes;
  }

  private emit(state: TallySessionState): void {
    this.state = state;
    this.onState(state);
  }
}
