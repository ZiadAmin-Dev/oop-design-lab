/**
 * Time source. Time is an *external ambient* dependency (Lesson §2.5):
 * code that calls `new Date()` directly hides it; a Clock contract
 * makes it visible, classified, and fakeable in tests.
 */
export interface Clock {
  /** Minutes since midnight, 0..1439 in this teaching lab. */
  nowMinutes(): number;
}

/** Real clock: the one place ambient system time legitimately enters. */
export class SystemClock implements Clock {
  public nowMinutes(): number {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }
}

/** Deterministic clock for demos and tests. */
export class FixedClock implements Clock {
  #minutes: number;

  constructor(minutes: number) {
    FixedClock.requireValidMinutes(minutes);
    this.#minutes = minutes;
  }

  public setMinutes(minutes: number): void {
    FixedClock.requireValidMinutes(minutes);
    this.#minutes = minutes;
  }

  public nowMinutes(): number {
    return this.#minutes;
  }

  private static requireValidMinutes(minutes: number): void {
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 1439) {
      throw new RangeError("Minutes must be a whole number in 0..1439.");
    }
  }
}
