/**
 * The abstraction: "give me the temperature in Celsius."
 *
 * Callers depend on this contract only. How a sensor measures —
 * direct digital reading, or a raw ADC value converted by a hidden
 * calibration formula — is implementation detail behind the interface.
 */
export interface TemperatureSensor {
  celsius(): number;
}

function requireFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

/** A digital sensor that already reports Celsius directly. */
export class DigitalThermometer implements TemperatureSensor {
  #celsius: number;

  constructor(celsius: number) {
    requireFinite(celsius, "Temperature");
    this.#celsius = celsius;
  }

  public celsius(): number {
    return this.#celsius;
  }
}

/**
 * A raw ADC sensor: internally it knows only an integer 0..1023.
 * The conversion to Celsius (linear calibration -40°C..125°C) is
 * implementation detail hidden behind the same interface.
 */
export class RawAdcThermometer implements TemperatureSensor {
  static readonly MIN_RAW = 0;
  static readonly MAX_RAW = 1023;

  #raw: number;

  constructor(raw: number) {
    if (!Number.isInteger(raw) || raw < RawAdcThermometer.MIN_RAW || raw > RawAdcThermometer.MAX_RAW) {
      throw new RangeError(
        `Raw reading must be a whole number between ${RawAdcThermometer.MIN_RAW} and ${RawAdcThermometer.MAX_RAW}.`,
      );
    }
    this.#raw = raw;
  }

  public celsius(): number {
    const range = RawAdcThermometer.MAX_RAW - RawAdcThermometer.MIN_RAW;
    return -40 + (this.#raw / range) * 165;
  }
}
