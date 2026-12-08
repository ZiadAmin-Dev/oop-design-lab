import type { WeatherProvider } from "./weather-provider";
import type { AlertFormatter } from "./alert-formatter";
import type { AlertSender } from "./alert-sender";

/**
 * Alert coordinator: the stable core of this dependency graph.
 *
 *   WeatherAlertService ──▶ WeatherProvider (contract)
 *                        ──▶ AlertFormatter (contract)
 *                        ──▶ AlertSender (contract)
 *
 * Concrete providers/formatters/senders depend inward on these
 * contracts; this service references none of them directly.
 */
export class WeatherAlertService {
  #provider: WeatherProvider;
  #formatter: AlertFormatter;
  #sender: AlertSender;
  #threshold: number;

  constructor(
    provider: WeatherProvider,
    formatter: AlertFormatter,
    sender: AlertSender,
    threshold: number,
  ) {
    if (provider == null) {
      throw new Error("A weather provider is required.");
    }
    if (formatter == null) {
      throw new Error("An alert formatter is required.");
    }
    if (sender == null) {
      throw new Error("An alert sender is required.");
    }
    if (!Number.isFinite(threshold)) {
      throw new RangeError("Alert threshold must be a finite number.");
    }

    this.#provider = provider;
    this.#formatter = formatter;
    this.#sender = sender;
    this.#threshold = threshold;
  }

  /**
   * Checks one city. Returns true exactly when an alert was sent
   * (temperature at or above threshold); false sends nothing.
   * Fail-fast: invalid input or a throwing provider stops the chain.
   */
  public checkCity(city: string): boolean {
    const cleanCity = city.trim();

    if (cleanCity.length === 0) {
      throw new Error("City must not be blank.");
    }

    const temperature = this.#provider.temperatureFor(cleanCity);

    if (!Number.isFinite(temperature)) {
      throw new Error("Provider returned a non-finite temperature.");
    }

    if (temperature < this.#threshold) {
      return false;
    }

    const message = this.#formatter.format(cleanCity, temperature, this.#threshold);
    this.#sender.send(message);
    return true;
  }
}
