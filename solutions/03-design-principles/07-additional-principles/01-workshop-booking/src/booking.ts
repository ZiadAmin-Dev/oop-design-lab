import { Workshop } from "./workshop";
import { requireNonBlankText } from "./validation";

/**
 * One member's seat in one workshop.
 * Least surprise: cancelling is terminal — a second cancel throws
 * instead of silently succeeding or double-freeing the seat.
 */
export class Booking {
  #workshop: Workshop;
  #memberName: string;
  #cancelled = false;

  constructor(workshop: Workshop, memberName: string) {
    if (workshop == null) {
      throw new Error("A workshop is required.");
    }

    this.#workshop = workshop;
    this.#memberName = requireNonBlankText(memberName, "Member name");
  }

  public get memberName(): string {
    return this.#memberName;
  }

  public get isCancelled(): boolean {
    return this.#cancelled;
  }

  /** Ask the booking; never chain booking → workshop → mode. */
  public workshopId(): string {
    return this.#workshop.id;
  }

  public workshopTitle(): string {
    return this.#workshop.title;
  }

  public placeLabel(): string {
    return this.#workshop.placeLabel();
  }

  public cancel(): void {
    if (this.#cancelled) {
      throw new Error("This booking has already been cancelled.");
    }
    this.#cancelled = true;
  }
}
