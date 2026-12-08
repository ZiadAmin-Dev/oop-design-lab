import { describe, expect, it } from "vitest";
import {
  BiometricLockMechanism,
  KeyLockMechanism,
  type LockMechanism,
} from "../src/lock-mechanism";
import { SecureDoor } from "../src/secure-door";

describe("KeyLockMechanism", () => {
  it("unlocks only for the exact code and locks again", () => {
    const mechanism = new KeyLockMechanism("4815");

    expect(mechanism.isUnlocked()).toBe(false);
    expect(mechanism.unlock("4815")).toBe("Key lock opened");
    expect(mechanism.isUnlocked()).toBe(true);
    expect(mechanism.lock()).toBe("Key lock locked");
    expect(mechanism.isUnlocked()).toBe(false);
  });

  it("refuses wrong codes without unlocking", () => {
    const mechanism = new KeyLockMechanism("4815");

    expect(() => mechanism.unlock("0000")).toThrowError(/Wrong lock code/);
    expect(mechanism.isUnlocked()).toBe(false);
  });

  it("rejects blank expected codes", () => {
    expect(() => new KeyLockMechanism(" ")).toThrowError(/must not be blank/);
  });
});

describe("BiometricLockMechanism", () => {
  it("unlocks only for the authorized finger", () => {
    const mechanism = new BiometricLockMechanism("finger-nadia");

    expect(mechanism.unlock("finger-nadia")).toBe(
      "Biometric lock opened for finger-nadia",
    );
    expect(mechanism.isUnlocked()).toBe(true);
    expect(mechanism.lock()).toBe("Biometric lock locked");
  });

  it("refuses unrecognized fingers and rejects blank enrollments", () => {
    const mechanism = new BiometricLockMechanism("finger-nadia");

    expect(() => mechanism.unlock("finger-omar")).toThrowError(
      /Finger not recognized/,
    );
    expect(mechanism.isUnlocked()).toBe(false);
    expect(() => new BiometricLockMechanism(" ")).toThrowError(/must not be blank/);
  });
});

describe("SecureDoor policy over any mechanism (DIP)", () => {
  it("opens through a key mechanism and locks again", () => {
    const door = new SecureDoor(new KeyLockMechanism("4815"));

    expect(door.isLocked).toBe(true);
    expect(door.unlockWith("4815")).toBe("Key lock opened");
    expect(door.isLocked).toBe(false);
    expect(door.lockDoor()).toBe("Key lock locked");
    expect(door.isLocked).toBe(true);
  });

  it("opens through a biometric mechanism with zero door changes", () => {
    const door = new SecureDoor(new BiometricLockMechanism("finger-nadia"));

    expect(door.unlockWith("finger-nadia")).toBe(
      "Biometric lock opened for finger-nadia",
    );
    expect(door.isLocked).toBe(false);
  });

  it("stays locked when the mechanism refuses the credential", () => {
    const door = new SecureDoor(new KeyLockMechanism("4815"));

    expect(() => door.unlockWith("9999")).toThrowError(/Wrong lock code/);
    expect(door.isLocked).toBe(true);
  });

  it("delegates exactly once per attempt (recording fake mechanism)", () => {
    const calls: string[] = [];
    const fake: LockMechanism = {
      unlock: (credential) => {
        calls.push(`unlock:${credential}`);
        return "opened";
      },
      lock: () => {
        calls.push("lock");
        return "locked";
      },
      isUnlocked: () => false,
    };
    const door = new SecureDoor(fake);

    expect(door.unlockWith("anything")).toBe("opened");
    expect(door.isLocked).toBe(false);
    expect(door.lockDoor()).toBe("locked");
    expect(calls).toEqual(["unlock:anything", "lock"]);
  });

  it("rejects a null mechanism at construction", () => {
    expect(
      () => new SecureDoor(null as unknown as LockMechanism),
    ).toThrowError(/lock mechanism is required/);
  });
});
