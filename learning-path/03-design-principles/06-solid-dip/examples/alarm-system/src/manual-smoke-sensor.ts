import type { SmokeSensor } from "./alarm-system";

/**
 * A manually-controlled sensor for demos/tests: smoke is whatever
 * the operator says it is. Real sensors (optical, heat) implement
 * the same contract behind the policy — AlarmSystem cannot tell.
 */
export class ManualSmokeSensor implements SmokeSensor {
  #smokeDetected: boolean;

  constructor(initiallySmokey = false) {
    this.#smokeDetected = initiallySmokey;
  }

  public setSmokeDetected(detected: boolean): void {
    this.#smokeDetected = detected;
  }

  public smokeDetected(): boolean {
    return this.#smokeDetected;
  }
}
