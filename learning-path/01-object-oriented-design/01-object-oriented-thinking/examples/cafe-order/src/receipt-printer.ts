import type { Order } from "./order";

/**
 * Collaborator contract for printing. The Order never formats
 * receipts itself — presentation is someone else's responsibility.
 */
export interface ReceiptPrinter {
  print(order: Order): string;
}

/** Default printer: plain-text receipt built from the order's views. */
export class PlainTextReceiptPrinter implements ReceiptPrinter {
  public print(order: Order): string {
    const rows = order.lines.map(
      (line) => `${line.quantity} x ${line.item.name} @ ${line.item.price}`,
    );

    rows.push(`Subtotal: ${order.subtotal}`);

    if (order.discount > 0) {
      rows.push(`Discount: -${order.discount}`);
    }

    rows.push(`Total: ${order.total}`);

    return rows.join("\n");
  }
}
