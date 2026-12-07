/**
 * Collaborator contract for delivery: send a finished receipt.
 * Whether that means email, a log, or a test recording is the
 * implementation's private business.
 */
export interface InvoiceSender {
  send(receipt: string): void;
}

/** Default sender used here: records receipts in a log. */
export class LogInvoiceSender implements InvoiceSender {
  #sentReceipts: string[] = [];

  public send(receipt: string): void {
    this.#sentReceipts.push(receipt);
  }

  /** Fresh copy of every receipt sent, in order. */
  public get sentReceipts(): readonly string[] {
    return [...this.#sentReceipts];
  }
}
