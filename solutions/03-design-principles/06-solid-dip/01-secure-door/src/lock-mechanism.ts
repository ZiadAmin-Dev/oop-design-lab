/**
 * The lock contract, defined by the door's policy side:
 * "unlock with this credential, lock again" — nothing about
 * codes, fingers, or hardware belongs above this line.
 */
export interface LockMechanism {
  unlock(credential: string): string;
  lock(): string;
  isUnlocked(): boolean;
}

/** Code lock: unlocks only for its exact expected code. */
export class KeyLockMechanism implements LockMechanism {
  #expectedCode: string;
  #unlocked = false;

  constructor(expectedCode: string) {
    if (expectedCode.trim().length === 0) {
      throw new Error("Lock code must not be blank.");
    }
    this.#expectedCode = expectedCode;
  }

  public isUnlocked(): boolean {
    return this.#unlocked;
  }

  public unlock(credential: string): string {
    if (credential !== this.#expectedCode) {
      throw new Error("Wrong lock code.");
    }

    this.#unlocked = true;
    return "Key lock opened";
  }

  public lock(): string {
    this.#unlocked = false;
    return "Key lock locked";
  }
}

/** Biometric lock: unlocks only for its authorized finger id. */
export class BiometricLockMechanism implements LockMechanism {
  #authorizedFingerId: string;
  #unlocked = false;

  constructor(authorizedFingerId: string) {
    if (authorizedFingerId.trim().length === 0) {
      throw new Error("Authorized finger id must not be blank.");
    }
    this.#authorizedFingerId = authorizedFingerId.trim();
  }

  public isUnlocked(): boolean {
    return this.#unlocked;
  }

  public unlock(credential: string): string {
    if (credential.trim() !== this.#authorizedFingerId) {
      throw new Error("Finger not recognized.");
    }

    this.#unlocked = true;
    return `Biometric lock opened for ${this.#authorizedFingerId}`;
  }

  public lock(): string {
    this.#unlocked = false;
    return "Biometric lock locked";
  }
}
