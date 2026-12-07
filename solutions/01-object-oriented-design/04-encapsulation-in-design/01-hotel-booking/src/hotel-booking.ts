export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "completed"
  | "cancelled";

/**
 * One hotel booking. Business rules live HERE, beside the state:
 *
 * - lifecycle: pending -> confirmed -> checked_in -> completed;
 * - cancellation: free from pending, 20% of the total from confirmed,
 *   refused once checked in / completed / already cancelled;
 * - total is computed from rate × nights, never stored.
 *
 * Callers tell the booking what to do; they never decide for it.
 */
export class HotelBooking {
  #reference: string;
  #guestName: string;
  #nightlyRate: number;
  #nights: number;
  #status: BookingStatus = "pending";
  #cancellationFee = 0;

  constructor(
    reference: string,
    guestName: string,
    nightlyRate: number,
    nights: number,
  ) {
    if (reference.trim().length === 0) {
      throw new Error("Booking reference must not be blank.");
    }

    if (guestName.trim().length === 0) {
      throw new Error("Guest name must not be blank.");
    }

    if (!Number.isFinite(nightlyRate) || nightlyRate < 0) {
      throw new RangeError("Nightly rate must be a finite number >= 0.");
    }

    if (!Number.isInteger(nights) || nights <= 0) {
      throw new RangeError("Nights must be a positive whole number.");
    }

    this.#reference = reference.trim();
    this.#guestName = guestName.trim();
    this.#nightlyRate = nightlyRate;
    this.#nights = nights;
  }

  public get reference(): string {
    return this.#reference;
  }

  public get guestName(): string {
    return this.#guestName;
  }

  public get nightlyRate(): number {
    return this.#nightlyRate;
  }

  public get nights(): number {
    return this.#nights;
  }

  public get status(): BookingStatus {
    return this.#status;
  }

  public get cancellationFee(): number {
    return this.#cancellationFee;
  }

  /** Computed from rate × nights — never stored, never stale. */
  public get total(): number {
    return this.#nightlyRate * this.#nights;
  }

  public confirm(): void {
    this.#requireStatus("pending", "confirm");
    this.#status = "confirmed";
  }

  public checkIn(): void {
    this.#requireStatus("confirmed", "check in");
    this.#status = "checked_in";
  }

  /** Completes the stay and returns the total charged. */
  public complete(): number {
    this.#requireStatus("checked_in", "complete");
    this.#status = "completed";
    return this.total;
  }

  /**
   * Cancels and returns the fee: 0 from pending,
   * 20% of the total from confirmed.
   */
  public cancel(): number {
    if (this.#status === "pending") {
      this.#cancellationFee = 0;
    } else if (this.#status === "confirmed") {
      this.#cancellationFee = this.total * 0.2;
    } else {
      throw new Error(
        `Cannot cancel a booking that is "${this.#status}".`,
      );
    }

    this.#status = "cancelled";
    return this.#cancellationFee;
  }

  #requireStatus(expected: BookingStatus, action: string): void {
    if (this.#status !== expected) {
      throw new Error(
        `Cannot ${action} a booking that is "${this.#status}".`,
      );
    }
  }
}
