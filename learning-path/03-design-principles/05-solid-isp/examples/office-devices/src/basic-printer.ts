import type { Printable } from "./printable";
import { requireNonBlankText } from "./validation";

/**
 * A plain printer: implements ONLY Printable.
 *
 * With segregated contracts it never pretends to scan/fax/copy —
 * no stub methods, no runtime surprises for services typed by role.
 */
export class BasicPrinter implements Printable {
  public print(document: string): string {
    return `PRINTED: ${requireNonBlankText(document, "Document")}`;
  }
}
