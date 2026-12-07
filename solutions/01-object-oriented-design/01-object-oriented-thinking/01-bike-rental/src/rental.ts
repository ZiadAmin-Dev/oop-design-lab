import { Bike } from "./bike";
import type { RatePolicy } from "./rate-policy";

/**
 * One rental of one bike by one customer.
 *
 * Responsibilities discovered from the requirements:
 * - knows its customer, bike, and booked hours (validated);
 * - asks its RatePolicy collaborator what the booking costs
 *   (delegation — pricing knowledge lives in the policy);
 * - starts the rental by telling the bike to go out, and finishes
 *   it by telling the bike to come back (collaboration);
 * - refuses to finish twice.
 */
export class Rental {
  #customerName: string;
  #bike: Bike;
  #hours: number;
  #ratePolicy: RatePolicy;
  #finished = false;

  constructor(
    customerName: string,
    bike: Bike,
    hours: number,
    ratePolicy: RatePolicy,
  ) {
    if (customerName.trim().length === 0) {
      throw new Error("Customer name must not be blank.");
    }

    if (bike == null) {
      throw new Error("A bike is required.");
    }

    if (!Number.isInteger(hours) || hours <= 0) {
      throw new RangeError("Rental hours must be a positive whole number.");
    }

    if (ratePolicy == null) {
      throw new Error("A rate policy is required.");
    }

    this.#customerName = customerName.trim();
    this.#bike = bike;
    this.#hours = hours;
    this.#ratePolicy = ratePolicy;
  }

  public get customerName(): string {
    return this.#customerName;
  }

  public get bike(): Bike {
    return this.#bike;
  }

  public get hours(): number {
    return this.#hours;
  }

  public get isFinished(): boolean {
    return this.#finished;
  }

  /** Cost of this booking, delegated to the rate policy. */
  public totalCharge(): number {
    return this.#ratePolicy.chargeFor(this.#hours);
  }

  /** Starts the rental: the bike goes out. */
  public start(): void {
    if (this.#finished) {
      throw new Error("A finished rental cannot be started.");
    }
    this.#bike.rentOut();
  }

  /** Finishes the rental: the bike comes back; returns the charge. */
  public finish(): number {
    if (this.#finished) {
      throw new Error("This rental has already been finished.");
    }

    this.#bike.returnBike();
    this.#finished = true;

    return this.totalCharge();
  }
}
