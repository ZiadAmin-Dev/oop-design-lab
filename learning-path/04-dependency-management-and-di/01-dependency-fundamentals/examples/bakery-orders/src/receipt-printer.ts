/**
 * Receipt printing: an infrastructure/device dependency. The desk
 * wants the *act* of printing; paper, drivers, and queues are details.
 */
export interface ReceiptPrinter {
  print(text: string): void;
}

/** Teaching stand-in: keeps printed lines in memory. */
export class MemoryReceiptPrinter implements ReceiptPrinter {
  #lines: string[] = [];

  public print(text: string): void {
    this.#lines.push(text);
  }

  public get lines(): readonly string[] {
    return [...this.#lines];
  }
}
