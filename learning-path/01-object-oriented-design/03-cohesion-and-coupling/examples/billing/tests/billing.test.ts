import { describe, expect, it } from "vitest";
import { Invoice } from "../src/invoice";
import { VatTaxPolicy, type TaxPolicy } from "../src/tax-policy";
import { PlainTextInvoiceFormatter, type InvoiceFormatter } from "../src/invoice-formatter";
import { LogInvoiceSender, type InvoiceSender } from "../src/invoice-sender";
import { BillingService } from "../src/billing-service";

function filledInvoice(): Invoice {
  const invoice = new Invoice();
  invoice.addLine("Notebook", 10, 2);
  invoice.addLine("Pen", 2.5, 4);
  return invoice;
}

function defaultService(): { service: BillingService; sender: LogInvoiceSender } {
  const sender = new LogInvoiceSender();
  const service = new BillingService(
    new VatTaxPolicy(10),
    new PlainTextInvoiceFormatter(),
    sender,
  );
  return { service, sender };
}

describe("Invoice (cohesive: lines and subtotal only)", () => {
  it("computes subtotal from its lines and merges repeats", () => {
    const invoice = filledInvoice();
    invoice.addLine("Pen", 2.5, 1);

    expect(invoice.lineCount).toBe(2);
    expect(invoice.subtotal).toBe(32.5);
  });

  it("rejects invalid lines without changing the invoice", () => {
    const invoice = new Invoice();
    expect(() => invoice.addLine("  ", 1)).toThrowError(/must not be blank/);
    expect(() => invoice.addLine("Pen", -1)).toThrowError(RangeError);
    expect(() => invoice.addLine("Pen", 1, 1.5)).toThrowError(RangeError);
    expect(invoice.lineCount).toBe(0);
  });

  it("rejects repricing an existing description", () => {
    const invoice = filledInvoice();
    expect(() => invoice.addLine("Pen", 3, 1)).toThrowError(/different price/);
    expect(invoice.subtotal).toBe(30);
  });

  it("hands out copies: mutating a snapshot cannot corrupt lines", () => {
    const invoice = filledInvoice();
    const snapshot = invoice.lines as unknown as { quantity: number }[];
    snapshot[0]!.quantity = 999;

    expect(invoice.subtotal).toBe(30);
  });
});

describe("VatTaxPolicy (cohesive: tax only)", () => {
  it("computes percentage tax", () => {
    expect(new VatTaxPolicy(10).taxFor(30)).toBe(3);
    expect(new VatTaxPolicy(0).taxFor(30)).toBe(0);
  });

  it.each([-1, 101, Number.NaN])("rejects rate %s", (rate) => {
    expect(() => new VatTaxPolicy(rate)).toThrowError(RangeError);
  });
});

describe("PlainTextInvoiceFormatter (cohesive: presentation only)", () => {
  it("formats lines, subtotal, tax, and total", () => {
    const text = new PlainTextInvoiceFormatter().format(filledInvoice(), 3, 33);

    expect(text).toContain("2 x Notebook @ 10");
    expect(text).toContain("Subtotal: 30");
    expect(text).toContain("Tax: 3");
    expect(text).toContain("Total: 33");
  });
});

describe("BillingService checkout (coordinator, loosely coupled)", () => {
  it("checks out end-to-end and sends exactly the returned receipt", () => {
    const { service, sender } = defaultService();

    const receipt = service.checkout(filledInvoice());

    expect(receipt).toContain("Total: 33");
    expect(sender.sentReceipts).toEqual([receipt]);
  });

  it("refuses an empty invoice without sending anything", () => {
    const { service, sender } = defaultService();

    expect(() => service.checkout(new Invoice())).toThrowError(/empty invoice/);
    expect(sender.sentReceipts).toEqual([]);
  });

  it("runs unchanged with fake collaborators for every dependency", () => {
    const calls: string[] = [];
    const fixedTax: TaxPolicy = {
      taxFor: (subtotal) => {
        calls.push(`tax:${subtotal}`);
        return 1;
      },
    };
    const fixedFormat: InvoiceFormatter = {
      format: (_invoice, tax, total) => {
        calls.push(`format:${tax}:${total}`);
        return "RECEIPT";
      },
    };
    const recording: InvoiceSender = {
      send: (receipt) => {
        calls.push(`send:${receipt}`);
      },
    };
    const service = new BillingService(fixedTax, fixedFormat, recording);

    expect(service.checkout(filledInvoice())).toBe("RECEIPT");
    expect(calls).toEqual(["tax:30", "format:1:31", "send:RECEIPT"]);
  });

  it("rejects missing collaborators at construction", () => {
    expect(
      () =>
        new BillingService(
          null as unknown as TaxPolicy,
          new PlainTextInvoiceFormatter(),
          new LogInvoiceSender(),
        ),
    ).toThrowError(/tax policy is required/);
    expect(
      () =>
        new BillingService(
          new VatTaxPolicy(10),
          new PlainTextInvoiceFormatter(),
          null as unknown as InvoiceSender,
        ),
    ).toThrowError(/sender is required/);
  });
});

describe("LogInvoiceSender", () => {
  it("records receipts and hands out copies", () => {
    const sender = new LogInvoiceSender();
    sender.send("r1");

    (sender.sentReceipts as string[]).push("forged");

    expect(sender.sentReceipts).toEqual(["r1"]);
  });
});
