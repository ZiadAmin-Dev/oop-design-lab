import type { Order } from "./order";

/**
 * Presentation contract used only TEMPORARILY by ReceiptGenerator:
 * a dependency (Uses-A), not a held collaborator. The generator
 * stores no formatter — one arrives per call.
 */
export interface ReceiptFormatter {
  format(order: Order): string;
}

/** Default formatter: plain-text receipt from order views. */
export class PlainTextReceiptFormatter implements ReceiptFormatter {
  public format(order: Order): string {
    const rows = order.lines.map(
      (line) => `${line.quantity} x ${line.title} (${line.isbn})`,
    );

    rows.push(`Total: ${order.subtotal}`);

    return rows.join("\n");
  }
}
