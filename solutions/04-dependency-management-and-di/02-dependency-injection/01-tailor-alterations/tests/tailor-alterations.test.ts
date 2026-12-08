import { describe, expect, it } from "vitest";
import { InMemoryFabricStock } from "../src/fabric-stock";
import { CatalogMeasuringService } from "../src/measuring-service";
import { MemoryLabelPrinter } from "../src/label-printer";
import { MemoryAuditLogger } from "../src/audit-logger";
import { RecordingPaymentGateway } from "../src/payment-gateway";
import { AlterationDesk } from "../src/alteration-desk";
import { createTailorShop } from "../src/composition-root";

function setup() {
  const fabric = new InMemoryFabricStock({ Wool: 10, Cotton: 20 });
  const measuring = new CatalogMeasuringService();
  const printer = new MemoryLabelPrinter();
  const desk = new AlterationDesk(fabric, measuring, printer);
  const payment = new RecordingPaymentGateway();
  return { desk, fabric, measuring, printer, payment };
}

describe("constructor injection (fail-fast core)", () => {
  it("rejects missing required collaborators", () => {
    const { fabric, measuring, printer } = setup();
    expect(
      () => new AlterationDesk(null as unknown as InMemoryFabricStock, measuring, printer),
    ).toThrowError(/fabric stock is required/);
    expect(
      () => new AlterationDesk(fabric, null as unknown as CatalogMeasuringService, printer),
    ).toThrowError(/measuring service is required/);
  });

  it("happy path charges the measured fee, reserves fabric, prints", () => {
    const { desk, fabric, printer, payment } = setup();

    const label = desk.completeAlteration("Lina", "coat", "Wool", 2, payment);

    expect(label).toBe("Alteration for Lina: Hem a coat — 800 cents (payment PAY-1)");
    expect(fabric.available("Wool")).toBe(8);
    expect(printer.lines).toEqual([label]);
    expect(payment.charges).toEqual(["PAY-1"]);
  });
});

describe("property injection (optional logger)", () => {
  it("completes with no logger; attaching records successes only", () => {
    const { desk, payment } = setup();
    desk.completeAlteration("Lina", "SHIRT", "Cotton", 1, payment);
    expect(desk.hasAuditLogger).toBe(false);

    const audit = new MemoryAuditLogger();
    desk.setAuditLogger(audit);
    desk.completeAlteration("Omar", "DRESS", "Wool", 1, payment);
    expect(audit.lines).toEqual([
      "DONE Alteration for Omar: Alter a dress — 500 cents (payment PAY-2)",
    ]);

    expect(() => desk.setAuditLogger(null as unknown as MemoryAuditLogger)).toThrowError(
      /audit logger is required/,
    );
  });
});

describe("method injection (per-job payment)", () => {
  it("one desk completes jobs through different gateways", () => {
    const { desk } = setup();
    const first = new RecordingPaymentGateway();
    const second = new RecordingPaymentGateway();

    desk.completeAlteration("Lina", "SHIRT", "Cotton", 1, first);
    desk.completeAlteration("Omar", "COAT", "Wool", 1, second);

    expect(first.charges).toEqual(["PAY-1"]);
    expect(second.charges).toEqual(["PAY-1"]);
  });
});

describe("refusals leave no traces", () => {
  it("unknown garment, short fabric, and declined payment touch nothing", () => {
    const { desk, fabric, printer, payment } = setup();
    const audit = new MemoryAuditLogger();
    desk.setAuditLogger(audit);

    expect(() => desk.completeAlteration("Lina", "TUX", "Wool", 1, payment)).toThrowError(
      /Unknown garment code/,
    );
    expect(() => desk.completeAlteration("Lina", "COAT", "Wool", 99, payment)).toThrowError(
      /available/,
    );
    payment.declineNextCharge();
    expect(() => desk.completeAlteration("Lina", "COAT", "Wool", 1, payment)).toThrowError(
      /declined/,
    );

    expect(fabric.available("Wool")).toBe(10);
    expect(printer.lines).toEqual([]);
    expect(audit.lines).toEqual([]);
  });

  it("invalid inputs and missing gateway rejected up front", () => {
    const { desk, fabric, payment } = setup();

    expect(() => desk.completeAlteration(" ", "COAT", "Wool", 1, payment)).toThrowError(
      /must not be blank/,
    );
    expect(() => desk.completeAlteration("Lina", "COAT", "Wool", 0, payment)).toThrowError(
      RangeError,
    );
    expect(() =>
      desk.completeAlteration("Lina", "COAT", "Wool", 1, null as unknown as RecordingPaymentGateway),
    ).toThrowError(/payment gateway is required/);
    expect(fabric.available("Wool")).toBe(10);
  });
});

describe("composition root + fakes", () => {
  it("createTailorShop returns a ready desk with audit attached", () => {
    const shop = createTailorShop({ Wool: 5 });

    const label = shop.desk.completeAlteration(
      "Lina",
      "DRESS",
      "Wool",
      2,
      shop.defaultPayment,
    );

    expect(shop.fabricStock.available("Wool")).toBe(3);
    expect(shop.auditLogger.lines).toEqual([`DONE ${label}`]);
  });

  it("literal fakes drive the desk unchanged (no concrete news inside)", () => {
    const printed: string[] = [];
    const desk = new AlterationDesk(
      { available: () => 50, reserve: () => undefined },
      { measure: (code) => ({ code, label: "Fake alteration", feeCents: 111 }) },
      { print: (text) => printed.push(text) },
    );

    const label = desk.completeAlteration(
      "Any",
      "ANYTHING",
      "AnyFabric",
      1,
      new RecordingPaymentGateway(),
    );

    expect(printed).toEqual([label]);
    expect(label).toContain("111 cents");
  });
});
