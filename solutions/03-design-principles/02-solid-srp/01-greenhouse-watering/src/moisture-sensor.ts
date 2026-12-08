/**
 * Sensor contract: moisture percentage (0..100) for a plant name.
 * Hardware/source mechanism lives behind this single method.
 */
export interface MoistureSensor {
  readingFor(plantName: string): number;
}

/** Default sensor: readings supplied at construction, copied in. */
export class StaticMoistureSensor implements MoistureSensor {
  #readings: Map<string, number>;

  constructor(readings: ReadonlyMap<string, number>) {
    if (readings == null) {
      throw new Error("Sensor readings are required.");
    }

    for (const reading of readings.values()) {
      if (!Number.isFinite(reading) || reading < 0 || reading > 100) {
        throw new RangeError("Moisture readings must be finite numbers between 0 and 100.");
      }
    }

    this.#readings = new Map(readings);
  }

  public readingFor(plantName: string): number {
    const cleanName = plantName.trim();

    if (cleanName.length === 0) {
      throw new Error("Plant name must not be blank.");
    }

    const reading = this.#readings.get(cleanName);

    if (reading === undefined) {
      throw new Error(`No moisture reading for "${cleanName}".`);
    }

    return reading;
  }
}
