import type { Invoice } from "./invoice";

/**
 * Collaborator contract for presentation: turn an invoice plus its
 * computed tax/total into a receipt string. Formatting knowledge
 * lives here only.
 */
export interface InvoiceFormatter {
  format(invoice: Invoice, taxAmount: number, total: number): string;
}

/** Default formatter: plain-text receipt lines. */
export class PlainTextInvoiceFormatter implements InvoiceFormatter {
  public format(invoice: Invoice, taxAmount: number, total: number): string {
    const rows = invoice.lines.map(
      (line) => `${line.quantity} x ${line.description} @ ${line.unitPrice}`,
    );

    rows.push(`Subtotal: ${invoice.subtotal}`);
    rows.push(`Tax: ${taxAmount}`);
    rows.push(`Total: ${total}`);

    return rows.join("\n");
  }
}
