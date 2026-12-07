/**
 * Collaborator contract: how much a rental of given hours costs.
 * The Rental depends on this interface, never on a concrete rate.
 */
export interface RatePolicy {
  chargeFor(hours: number): number;
}

/** Flat hourly rate: hours × price per hour. */
export class HourlyRatePolicy implements RatePolicy {
  #ratePerHour: number;

  constructor(ratePerHour: number) {
    if (!Number.isFinite(ratePerHour) || ratePerHour <= 0) {
      throw new RangeError("Rate per hour must be a finite number > 0.");
    }
    this.#ratePerHour = ratePerHour;
  }

  public chargeFor(hours: number): number {
    return hours * this.#ratePerHour;
  }
}
