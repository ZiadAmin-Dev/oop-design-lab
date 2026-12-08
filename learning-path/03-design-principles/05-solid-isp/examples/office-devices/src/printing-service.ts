import type { Printable } from "./printable";
import { requireNonBlankText } from "./validation";

/**
 * Printing use-case: depends ONLY on Printable.
 * A BasicPrinter is a complete, honest collaborator here —
 * scanning/faxing never enter this service's dependency surface.
 */
export class PrintingService {
  #printer: Printable;

  constructor(printer: Printable) {
    if (printer == null) {
      throw new Error("A printer is required.");
    }
    this.#printer = printer;
  }

  public printDocument(document: string): string {
    return this.#printer.print(requireNonBlankText(document, "Document"));
  }
}
