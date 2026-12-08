import { Booking } from "./booking";
import { Workshop } from "./workshop";
import type { WorkshopRepository } from "./workshop-repository";
import type { BookingNotifier } from "./booking-notifier";

/**
 * Booking coordinator (Controller). Sequencing and the seat-limit
 * rule only; delivery terms live in DeliveryMode, storage in
 * WorkshopRepository, announcements in BookingNotifier, and the
 * cancel transition inside Booking (Separation of Concerns).
 *
 * Least surprise in sequencing: every refusal (unknown workshop,
 * full workshop) is checked before the notifier hears a word.
 */
export class BookingService {
  #repository: WorkshopRepository;
  #notifier: BookingNotifier;
  #bookings: Booking[] = [];

  constructor(repository: WorkshopRepository, notifier: BookingNotifier) {
    if (repository == null) {
      throw new Error("A workshop repository is required.");
    }
    if (notifier == null) {
      throw new Error("A booking notifier is required.");
    }

    this.#repository = repository;
    this.#notifier = notifier;
  }

  /** Registers a workshop offering for booking. */
  public registerWorkshop(workshop: Workshop): void {
    this.#repository.save(workshop);
  }

  /**
   * Books one seat for a member. Refused when the workshop is
   * unknown or already at its seat limit.
   */
  public bookSeat(workshopId: string, memberName: string): Booking {
    const workshop = this.#repository.findById(workshopId);

    if (workshop === undefined) {
      throw new Error(`No registered workshop with id "${workshopId.trim()}".`);
    }

    const taken = this.#bookings.filter(
      (booking) => booking.workshopId() === workshop.id && !booking.isCancelled,
    ).length;

    if (taken >= workshop.seatLimit()) {
      throw new Error(`Workshop "${workshop.id}" is fully booked.`);
    }

    const booking = new Booking(workshop, memberName);
    this.#bookings.push(booking);

    this.#notifier.notify(
      `Booked ${booking.memberName} into "${booking.workshopTitle()}" (${booking.placeLabel()})`,
    );

    return booking;
  }

  /** Cancels through the booking's own guarded transition. */
  public cancelBooking(booking: Booking): void {
    booking.cancel();
  }
}
