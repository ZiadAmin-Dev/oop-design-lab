/**
 * HIGH-LEVEL POLICY: when smoke is detected, raise the alarm.
 *
 * DIP in one file: the policy defines the two contracts it needs
 * (SmokeSensor, AlarmDevice) and depends ONLY on them. Low-level
 * implementations (devices.ts) depend inward on these contracts —
 * the arrows point from detail to policy, never the reverse.
 */

/** What the policy needs from the sensing world: one truthful answer. */
export interface SmokeSensor {
  smokeDetected(): boolean;
}

/** What the policy needs from the alarming world: raise the alarm. */
export interface AlarmDevice {
  activate(): string;
}

/**
 * The alarm policy (stable): ask the sensor, and only on smoke
 * tell the device to activate. It knows no sirens, strobes,
 * wiring, or phone lines — those are details behind contracts.
 */
export class AlarmSystem {
  #sensor: SmokeSensor;
  #alarmDevice: AlarmDevice;

  constructor(sensor: SmokeSensor, alarmDevice: AlarmDevice) {
    if (sensor == null) {
      throw new Error("A smoke sensor is required.");
    }
    if (alarmDevice == null) {
      throw new Error("An alarm device is required.");
    }

    this.#sensor = sensor;
    this.#alarmDevice = alarmDevice;
  }

  /**
   * One policy check. Returns true exactly when the alarm was
   * activated; false (no device call) when there is no smoke.
   */
  public checkAndAlarm(): boolean {
    if (!this.#sensor.smokeDetected()) {
      return false;
    }

    this.#alarmDevice.activate();
    return true;
  }
}
