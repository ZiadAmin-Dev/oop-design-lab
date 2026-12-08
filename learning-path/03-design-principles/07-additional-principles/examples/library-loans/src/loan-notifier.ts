/**
 * Announcement contract for loan events (one job: telling).
 * Channels vary behind this single-method surface.
 */
export interface LoanNotifier {
  notify(message: string): void;
}

/** Default notifier used here: records messages in a log. */
export class LogLoanNotifier implements LoanNotifier {
  #messages: string[] = [];

  public notify(message: string): void {
    this.#messages.push(message);
  }

  public get messages(): readonly string[] {
    return [...this.#messages];
  }
}
