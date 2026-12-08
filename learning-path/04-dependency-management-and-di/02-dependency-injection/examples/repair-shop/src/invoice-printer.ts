/**
 * Invoice printing: an infrastructure/device dependency.
 * Injected by CONSTRUCTOR with the other always-required core.
 */
export interface InvoicePrinter {
  print(text: string): void;
}

/** Teaching stand-in: keeps printed invoices in memory. */
export class MemoryInvoicePrinter implements InvoicePrinter {
  #lines: string[] = [];

  public print(text: string): void {
    this.#lines.push(text);
  }

  public get lines(): readonly string[] {
    return [...this.#lines];
  }
}
