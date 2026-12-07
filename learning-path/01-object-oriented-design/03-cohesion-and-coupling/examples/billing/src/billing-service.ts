import type { Invoice } from "./invoice";
import type { TaxPolicy } from "./tax-policy";
import type { InvoiceFormatter } from "./invoice-formatter";
import type { InvoiceSender } from "./invoice-sender";

/**
 * Checkout coordinator. One workflow, zero domain rules of its own:
 *
 *   require a non-empty invoice -> ask the tax policy ->
 *   ask the formatter -> hand the receipt to the sender.
 *
 * Every collaborator is depended on through its contract only, so
 * tax rules, formatting, and delivery can each change alone.
 */
export class BillingService {
  #taxPolicy: TaxPolicy;
  #formatter: InvoiceFormatter;
  #sender: InvoiceSender;

  constructor(taxPolicy: TaxPolicy, formatter: InvoiceFormatter, sender: InvoiceSender) {
    if (taxPolicy == null) {
      throw new Error("A tax policy is required.");
    }
    if (formatter == null) {
      throw new Error("An invoice formatter is required.");
    }
    if (sender == null) {
      throw new Error("An invoice sender is required.");
    }

    this.#taxPolicy = taxPolicy;
    this.#formatter = formatter;
    this.#sender = sender;
  }

  /** Checks out an invoice and returns the sent receipt. */
  public checkout(invoice: Invoice): string {
    if (invoice == null) {
      throw new Error("An invoice is required.");
    }

    if (invoice.lineCount === 0) {
      throw new Error("An empty invoice cannot be checked out.");
    }

    const taxAmount = this.#taxPolicy.taxFor(invoice.subtotal);
    const total = invoice.subtotal + taxAmount;
    const receipt = this.#formatter.format(invoice, taxAmount, total);

    this.#sender.send(receipt);
    return receipt;
  }
}
