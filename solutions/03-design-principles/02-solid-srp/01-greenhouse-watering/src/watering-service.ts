import type { Greenhouse } from "./greenhouse";
import type { MoistureSensor } from "./moisture-sensor";
import type { PlantAlerter } from "./plant-alerter";

/**
 * Watering coordinator. Sequencing only:
 * find plant -> read sensor -> if below threshold, water + alert.
 *
 * Threshold comparison policy lives here (service input); thirst
 * state lives in Plant; readings in the sensor; delivery in alerter.
 */
export class WateringService {
  #greenhouse: Greenhouse;
  #sensor: MoistureSensor;
  #alerter: PlantAlerter;

  constructor(greenhouse: Greenhouse, sensor: MoistureSensor, alerter: PlantAlerter) {
    if (greenhouse == null) {
      throw new Error("A greenhouse is required.");
    }
    if (sensor == null) {
      throw new Error("A moisture sensor is required.");
    }
    if (alerter == null) {
      throw new Error("A plant alerter is required.");
    }

    this.#greenhouse = greenhouse;
    this.#sensor = sensor;
    this.#alerter = alerter;
  }

  /**
   * Waters the named plant iff its moisture is below the threshold.
   * Returns true exactly when watering (and alerting) happened.
   */
  public checkPlantByName(name: string, moistureThreshold: number): boolean {
    if (!Number.isFinite(moistureThreshold) || moistureThreshold < 0 || moistureThreshold > 100) {
      throw new RangeError("Moisture threshold must be a finite number between 0 and 100.");
    }

    const plant = this.#greenhouse.findByName(name);

    if (plant === undefined) {
      throw new Error(`No plant named "${name.trim()}" is registered.`);
    }

    const moisture = this.#sensor.readingFor(plant.name);

    if (!Number.isFinite(moisture)) {
      throw new Error("Sensor returned a non-finite moisture reading.");
    }

    if (moisture >= moistureThreshold) {
      return false;
    }

    plant.water();
    this.#alerter.alert(`Watering ${plant.name}: moisture ${moisture} below ${moistureThreshold}`);
    return true;
  }
}
