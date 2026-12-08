import type { Printable } from "./printable";
import type { Scannable } from "./scannable";
import type { Faxable } from "./faxable";
import type { Copyable } from "./copyable";
import { requireNonBlankText } from "./validation";

/**
 * All-in-one device: implements every role — because it can do
 * every job honestly. Clients still depend only on the one role
 * interface they actually need.
 */
export class AllInOnePrinter implements Printable, Scannable, Faxable, Copyable {
  public print(document: string): string {
    return `PRINTED: ${requireNonBlankText(document, "Document")}`;
  }

  public scan(document: string): string {
    return `SCANNED: ${requireNonBlankText(document, "Document")}`;
  }

  public copy(document: string): string {
    return `COPIED: ${requireNonBlankText(document, "Document")}`;
  }

  public sendFax(number: string, document: string): string {
    const cleanNumber = requireNonBlankText(number, "Fax number");
    const cleanDocument = requireNonBlankText(document, "Document");

    if (!/^[0-9+]+$/.test(cleanNumber)) {
      throw new Error("Fax number must be digits (optionally starting with +).");
    }

    return `FAXED to ${cleanNumber}: ${cleanDocument}`;
  }
}
