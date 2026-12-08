import { describe, expect, it } from "vitest";
import { InMemoryPartsStock } from "../src/parts-stock";
import { CatalogDiagnosticScanner } from "../src/diagnostic-scanner";
import { MemoryInvoicePrinter } from "../src/invoice-printer";
import { MemoryAuditLogger } from "../src/audit-logger";
import { RecordingPaymentGateway } from "../src/payment-gateway";
import { RepairDesk } from "../src/repair-desk";
import { createRepairShop } from "../src/composition-root";

function setup() {
  const parts = new InMemoryPartsStock({ Chain: 3, BrakePad: 4 });
  const scanner = new CatalogDiagnosticScanner();
  const printer = new MemoryInvoicePrinter();
  const desk = new RepairDesk(parts, scanner, printer);
  const payment = new RecordingPaymentGateway();
  return { desk, parts, scanner, printer, payment };
}

describe("constructor injection (required core, fail-fast)", () => {
  it("rejects any missing required collaborator at construction", () => {
    const { parts, scanner, printer } = setup();

    expect(
      () => new RepairDesk(null as unknown as InMemoryPartsStock, scanner, printer),
    ).toThrowError(/parts stock is required/);
    expect(
      () => new RepairDesk(parts, null as unknown as CatalogDiagnosticScanner, printer),
    ).toThrowError(/scanner is required/);
    expect(
      () => new RepairDesk(parts, scanner, null as unknown as MemoryInvoicePrinter),
    ).toThrowError(/printer is required/);
  });

  it("a correctly wired desk books end-to-end", () => {
    const { desk, parts, printer, payment } = setup();

    const invoice = desk.bookRepair("Road bike", "CHAIN", "Chain", 1, 2500, payment);

    expect(invoice).toBe(
      "Repair Road bike: Replace the chain (~45 min) — 2500 cents (payment PAY-1)",
    );
    expect(parts.available("Chain")).toBe(2);
    expect(printer.lines).toEqual([invoice]);
    expect(payment.charges).toEqual(["PAY-1"]);
  });
});

describe("property injection (optional audit logger)", () => {
  it("repairs work with no logger attached — and record nothing", () => {
    const { desk, printer, payment } = setup();
    expect(desk.hasAuditLogger).toBe(false);

    const invoice = desk.bookRepair("Road bike", "BRAKE", "BrakePad", 1, 1500, payment);

    expect(printer.lines).toEqual([invoice]); // still fully works
  });

  it("attaching a logger records successes only, and can be replaced", () => {
    const { desk, payment } = setup();
    const first = new MemoryAuditLogger();
    const second = new MemoryAuditLogger();

    desk.setAuditLogger(first);
    expect(desk.hasAuditLogger).toBe(true);
    desk.bookRepair("Road bike", "BRAKE", "BrakePad", 1, 1500, payment);
    expect(first.lines).toEqual([
      "BOOKED Repair Road bike: Adjust the brakes (~30 min) — 1500 cents (payment PAY-1)",
    ]);

    desk.setAuditLogger(second);
    desk.bookRepair("Road bike", "BRAKE", "BrakePad", 1, 1500, payment);
    expect(second.lines).toHaveLength(1);
    expect(first.lines).toHaveLength(1); // replaced, not accumulated

    expect(() => desk.setAuditLogger(null as unknown as MemoryAuditLogger)).toThrowError(
      /audit logger is required/,
    );
  });
});

describe("method injection (per-call payment gateway)", () => {
  it("the same desk completes jobs through different gateways", () => {
    const { desk } = setup();
    const cardGateway = new RecordingPaymentGateway();
    const cashGateway = new RecordingPaymentGateway();

    const first = desk.bookRepair("Bike A", "GEAR", "Chain", 1, 3000, cardGateway);
    const second = desk.bookRepair("Bike B", "BRAKE", "BrakePad", 1, 1200, cashGateway);

    expect(first).toContain("PAY-1");
    expect(second).toContain("PAY-1"); // each gateway owns its numbering
    expect(cardGateway.charges).toEqual(["PAY-1"]);
    expect(cashGateway.charges).toEqual(["PAY-1"]);
  });

  it("a missing per-call gateway is rejected before diagnosis side effects", () => {
    const { desk, parts, printer } = setup();

    expect(() =>
      desk.bookRepair(
        "Road bike",
        "CHAIN",
        "Chain",
        1,
        2500,
        null as unknown as RecordingPaymentGateway,
      ),
    ).toThrowError(/payment gateway is required/);
    expect(parts.available("Chain")).toBe(3);
    expect(printer.lines).toEqual([]);
  });
});

describe("booking refusals leave no traces", () => {
  it("unknown fault codes refuse before payment, stock, or printing", () => {
    const { desk, parts, printer, payment } = setup();

    expect(() => desk.bookRepair("Road bike", "MOTOR", "Chain", 1, 2500, payment)).toThrowError(
      /Unknown fault code/,
    );
    expect(parts.available("Chain")).toBe(3);
    expect(payment.charges).toEqual([]);
    expect(printer.lines).toEqual([]);
  });

  it("short parts refuse before charging; declined payment reserves nothing", () => {
    const { desk, parts, printer, payment } = setup();
    const audit = new MemoryAuditLogger();
    desk.setAuditLogger(audit);

    expect(() => desk.bookRepair("Road bike", "CHAIN", "Chain", 9, 2500, payment)).toThrowError(
      /available/,
    );
    expect(payment.charges).toEqual([]);

    payment.declineNextCharge();
    expect(() => desk.bookRepair("Road bike", "CHAIN", "Chain", 1, 2500, payment)).toThrowError(
      /declined/,
    );
    expect(parts.available("Chain")).toBe(3);
    expect(printer.lines).toEqual([]);
    expect(audit.lines).toEqual([]); // failures are never audited as bookings
  });

  it("rejects invalid inputs before touching collaborators", () => {
    const { desk, parts, printer, payment } = setup();

    expect(() => desk.bookRepair(" ", "CHAIN", "Chain", 1, 2500, payment)).toThrowError(
      /must not be blank/,
    );
    expect(() => desk.bookRepair("Bike", "CHAIN", "Chain", 0, 2500, payment)).toThrowError(
      RangeError,
    );
    expect(() => desk.bookRepair("Bike", "CHAIN", "Chain", 1, -5, payment)).toThrowError(
      RangeError,
    );
    expect(parts.available("Chain")).toBe(3);
    expect(payment.charges).toEqual([]);
    expect(printer.lines).toEqual([]);
  });
});

describe("stand-ins", () => {
  it("scanner knows its catalog, normalizes codes, copies diagnoses", () => {
    const scanner = new CatalogDiagnosticScanner();
    const diagnosis = scanner.diagnose(" chain ");
    expect(diagnosis).toEqual({
      code: "CHAIN",
      label: "Replace the chain",
      estimatedMinutes: 45,
    });
    diagnosis.label = "forged";
    expect(scanner.diagnose("CHAIN").label).toBe("Replace the chain");
  });

  it("parts stock validates seeds and refuses over-reservation", () => {
    expect(() => new InMemoryPartsStock({ Chain: -1 })).toThrowError(RangeError);
    const stock = new InMemoryPartsStock({ Chain: 1 });
    expect(() => stock.reserve("Chain", 2)).toThrowError(/available/);
    expect(stock.available("Chain")).toBe(1);
  });
});

describe("composition root (manual DI)", () => {
  it("createRepairShop wires a ready desk with audit attached", () => {
    const shop = createRepairShop({ Chain: 2 });

    const invoice = shop.desk.bookRepair(
      "City bike",
      "GEAR",
      "Chain",
      1,
      3200,
      shop.defaultPayment,
    );

    expect(invoice).toContain("Repair the gears (~60 min)");
    expect(shop.partsStock.available("Chain")).toBe(1);
    expect(shop.printer.lines).toEqual([invoice]);
    expect(shop.auditLogger.lines).toEqual([`BOOKED ${invoice}`]);
    expect(shop.desk.hasAuditLogger).toBe(true);
  });

  it("every other class in the graph stays free of concrete news", () => {
    // Behavioral proof: literal fakes drive the desk unchanged.
    const booked: string[] = [];
    const fakeParts = {
      available: () => 99,
      reserve: () => undefined,
    };
    const fakeScanner = {
      diagnose: (code: string) => ({ code, label: "Fake fix", estimatedMinutes: 5 }),
    };
    const fakePrinter = { print: (text: string) => booked.push(text) };
    const desk = new RepairDesk(fakeParts, fakeScanner, fakePrinter);

    const invoice = desk.bookRepair(
      "Any bike",
      "WHATEVER",
      "Thing",
      1,
      100,
      new RecordingPaymentGateway(),
    );

    expect(booked).toEqual([invoice]);
    expect(invoice).toContain("Fake fix (~5 min)");
  });
});
