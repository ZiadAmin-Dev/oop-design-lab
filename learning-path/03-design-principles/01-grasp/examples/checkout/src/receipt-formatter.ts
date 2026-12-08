import type { Order } from "./order";

/**
 * Presentation contract: order + payment outcome -> receipt text.
 * Formatting knowledge lives here only (Pure Fabrication support).
 */
export interface ReceiptFormatter {
  format(order: Order, paymentReceipt: string): string;
}

/** Default formatter: plain-text receipt. */
export class PlainTextReceiptFormatter implements ReceiptFormatter {
  public format(order: Order, paymentReceipt: string): string {
    const rows = order.lines.map(
      (line) => `${line.quantity} x ${line.name}`,
    );

    rows.push(`Total: ${order.subtotal}`);
    rows.push(paymentReceipt);

    return rows.join("\n");
  }
}
