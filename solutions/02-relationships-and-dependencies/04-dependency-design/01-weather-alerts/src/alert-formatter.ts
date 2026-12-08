/**
 * Presentation contract: one alert message from measured facts.
 * Wording/layout live behind this single method.
 */
export interface AlertFormatter {
  format(city: string, temperature: number, threshold: number): string;
}

/** Default formatter: plain-text heat alert. */
export class PlainTextAlertFormatter implements AlertFormatter {
  public format(city: string, temperature: number, threshold: number): string {
    return `Heat alert for ${city}: ${temperature}°C (threshold ${threshold}°C)`;
  }
}
