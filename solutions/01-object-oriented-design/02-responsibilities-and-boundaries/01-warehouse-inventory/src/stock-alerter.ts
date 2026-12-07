/**
 * Collaborator contract for low-stock announcements.
 * A pure fabrication: alerting is not a stock item's domain job,
 * so exactly one collaborator owns it.
 */
export interface StockAlerter {
  alert(message: string): void;
}

/** Default alerter used here: records messages in a log. */
export class MessageLogAlerter implements StockAlerter {
  #messages: string[] = [];

  public alert(message: string): void {
    this.#messages.push(message);
  }

  public get messages(): readonly string[] {
    return [...this.#messages];
  }
}
