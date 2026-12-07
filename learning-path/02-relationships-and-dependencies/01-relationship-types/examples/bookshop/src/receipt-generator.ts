import type { Order } from "./order";
import type { ReceiptFormatter } from "./receipt-formatter";

/**
 * Stateless receipt generator: DEPENDENCY (Uses-A), not association.
 *
 * It holds no formatter field. A formatter is passed per call,
 * used, and forgotten — the weakest, most flexible link in the
 * relationship taxonomy. The same generator serves any formatter.
 */
export class ReceiptGenerator {
  public generate(order: Order, formatter: ReceiptFormatter): string {
    if (order == null) {
      throw new Error("An order is required.");
    }

    if (formatter == null) {
      throw new Error("A receipt formatter is required.");
    }

    return formatter.format(order);
  }
}
