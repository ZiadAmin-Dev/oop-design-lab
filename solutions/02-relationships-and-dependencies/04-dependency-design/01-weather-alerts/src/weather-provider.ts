/**
 * Weather contract: temperature in Celsius for a city.
 * Where readings come from is volatile mechanism behind this surface.
 */
export interface WeatherProvider {
  temperatureFor(city: string): number;
}

/**
 * Default provider backed by a supplied map (copied defensively).
 * Unknown cities are errors — silence would corrupt alert decisions.
 */
export class StaticWeatherProvider implements WeatherProvider {
  #temperatures: Map<string, number>;

  constructor(temperatures: ReadonlyMap<string, number>) {
    if (temperatures == null) {
      throw new Error("Temperatures are required.");
    }

    for (const temperature of temperatures.values()) {
      if (!Number.isFinite(temperature)) {
        throw new RangeError("Temperatures must be finite numbers.");
      }
    }

    this.#temperatures = new Map(temperatures);
  }

  public temperatureFor(city: string): number {
    const cleanCity = city.trim();

    if (cleanCity.length === 0) {
      throw new Error("City must not be blank.");
    }

    const temperature = this.#temperatures.get(cleanCity);

    if (temperature === undefined) {
      throw new Error(`No weather data for "${cleanCity}".`);
    }

    return temperature;
  }
}
