import type { TemperatureSensor } from "./temperature-sensor";

/**
 * Displays a temperature from any sensor.
 *
 * The display depends only on the TemperatureSensor abstraction.
 * It never asks which concrete sensor it holds, reads no raw values,
 * and contains no conversion formula — swapping sensor hardware
 * cannot change this class.
 */
export class WeatherDisplay {
  #sensor: TemperatureSensor;

  constructor(sensor: TemperatureSensor) {
    if (sensor == null) {
      throw new Error("A temperature sensor is required.");
    }
    this.#sensor = sensor;
  }

  public show(): string {
    const celsius = this.#sensor.celsius();
    return `Temperature: ${celsius.toFixed(1)}°C`;
  }
}
