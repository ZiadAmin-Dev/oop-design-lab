import type { AlarmDevice } from "./alarm-system";

/**
 * LOW-LEVEL DETAILS: concrete alarm hardware.
 * Each depends INWARD on the policy's AlarmDevice contract —
 * change the hardware, and AlarmSystem never notices.
 */

/** A siren: owns its sounding state; activate() always succeeds. */
export class Siren implements AlarmDevice {
  #sounding = false;

  public get isSounding(): boolean {
    return this.#sounding;
  }

  public activate(): string {
    this.#sounding = true;
    return "SIREN sounding";
  }
}

/** A strobe light: counts flashes each activation. */
export class StrobeLight implements AlarmDevice {
  #flashes = 0;

  public get flashes(): number {
    return this.#flashes;
  }

  public activate(): string {
    this.#flashes += 3;
    return `STROBE flashing (${this.#flashes} flashes)`;
  }
}
