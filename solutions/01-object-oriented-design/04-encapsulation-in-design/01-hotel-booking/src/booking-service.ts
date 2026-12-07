import { HotelBooking } from "./hotel-booking";

/**
 * Front-desk coordinator: registry + telling bookings what to do.
 *
 * It decides nothing about fees, totals, or transitions — those
 * rules live in HotelBooking. The service finds and forwards.
 */
export class BookingService {
  #bookings: HotelBooking[] = [];

  /** Registers a new booking (the service creates what it holds). */
  public registerBooking(
    reference: string,
    guestName: string,
    nightlyRate: number,
    nights: number,
  ): HotelBooking {
    const booking = new HotelBooking(reference, guestName, nightlyRate, nights);

    const duplicate = this.#bookings.some(
      (existing) =>
        existing.reference.toLowerCase() === booking.reference.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`Booking "${booking.reference}" is already registered.`);
    }

    this.#bookings.push(booking);
    return booking;
  }

  public findByReference(reference: string): HotelBooking | undefined {
    const cleanReference = reference.trim().toLowerCase();
    return this.#bookings.find(
      (booking) => booking.reference.toLowerCase() === cleanReference,
    );
  }

  public confirmBooking(reference: string): void {
    this.#find(reference).confirm();
  }

  public checkInBooking(reference: string): void {
    this.#find(reference).checkIn();
  }

  public completeBooking(reference: string): number {
    return this.#find(reference).complete();
  }

  /** Cancels via the booking's own rule; returns the fee it set. */
  public cancelBooking(reference: string): number {
    return this.#find(reference).cancel();
  }

  #find(reference: string): HotelBooking {
    const booking = this.findByReference(reference);

    if (booking === undefined) {
      throw new Error(`No booking with reference "${reference.trim()}" exists.`);
    }

    return booking;
  }
}
