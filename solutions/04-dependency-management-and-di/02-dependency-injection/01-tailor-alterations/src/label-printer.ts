/**
 * Label printing: an infrastructure device.
 * Constructor-injected with the always-required core.
 */
export interface LabelPrinter {
  print(text: string): void;
}

/** Teaching stand-in: keeps printed labels in memory. */
export class MemoryLabelPrinter implements LabelPrinter {
  #lines: string[] = [];

  public print(text: string): void {
    this.#lines.push(text);
  }

  public get lines(): readonly string[] {
    return [...this.#lines];
  }
}
