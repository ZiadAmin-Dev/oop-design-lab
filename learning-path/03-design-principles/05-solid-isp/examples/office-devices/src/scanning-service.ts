import type { Scannable } from "./scannable";
import { requireNonBlankText } from "./validation";

/**
 * Scanning use-case: depends ONLY on Scannable.
 * It cannot be constructed with a print-only device — the type
 * system refuses the mismatch before any runtime surprise.
 */
export class ScanningService {
  #scanner: Scannable;

  constructor(scanner: Scannable) {
    if (scanner == null) {
      throw new Error("A scanner is required.");
    }
    this.#scanner = scanner;
  }

  public scanDocument(document: string): string {
    return this.#scanner.scan(requireNonBlankText(document, "Document"));
  }
}
