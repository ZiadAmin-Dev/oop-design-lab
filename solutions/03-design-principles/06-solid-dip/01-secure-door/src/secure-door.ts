import type { LockMechanism } from "./lock-mechanism";

/**
 * The door policy (high level): locked until a credential unlocks
 * the injected mechanism; locking re-engages it. The door knows
 * no codes, fingers, or hardware — details depend inward on the
 * LockMechanism contract this file's policy relies on.
 */
export class SecureDoor {
  #mechanism: LockMechanism;
  #isLocked = true;

  constructor(mechanism: LockMechanism) {
    if (mechanism == null) {
      throw new Error("A lock mechanism is required.");
    }
    this.#mechanism = mechanism;
  }

  public get isLocked(): boolean {
    return this.#isLocked;
  }

  /**
   * Attempts to unlock with a credential. The mechanism decides
   * validity; on success the door opens, on refusal (throw) the
   * door provably stays locked.
   */
  public unlockWith(credential: string): string {
    const result = this.#mechanism.unlock(credential);
    this.#isLocked = false;
    return result;
  }

  public lockDoor(): string {
    const result = this.#mechanism.lock();
    this.#isLocked = true;
    return result;
  }
}
