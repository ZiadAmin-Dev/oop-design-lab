/** Announcement contract for booking events (one job: telling). */
export interface BookingNotifier {
  notify(message: string): void;
}

/** Default notifier used here: records messages in a log. */
export class LogBookingNotifier implements BookingNotifier {
  #messages: string[] = [];

  public notify(message: string): void {
    this.#messages.push(message);
  }

  public get messages(): readonly string[] {
    return [...this.#messages];
  }
}
