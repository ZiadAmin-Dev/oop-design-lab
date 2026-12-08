import { describe, expect, it } from "vitest";
import { InMemoryStockLedger } from "../src/stock-ledger";
import { FixedClock, SystemClock } from "../src/clock";
import { DemoPaymentGateway } from "../src/payment-gateway";
import { MemoryReceiptPrinter } from "../src/receipt-printer";
import { OrderDesk } from "../src/order-desk";

function setup(minutes = 600) {
  const stock = new InMemoryStockLedger({ Sourdough: 5, Croissant: 2 });
  const clock = new FixedClock(minutes);
  const payment = new DemoPaymentGateway();
  const printer = new MemoryReceiptPrinter();
  const desk = new OrderDesk(stock, clock, payment, printer);
  return { desk, stock, clock, payment, printer };
}

describe("InMemoryStockLedger (business knowledge, infra implementation)", () => {
  it("reports seeded counts, zero for unknown items, trims lookups", () => {
    const stock = new InMemoryStockLedger({ Sourdough: 5 });
    expect(stock.available("Sourdough")).toBe(5);
    expect(stock.available("  Sourdough ")).toBe(5);
    expect(stock.available("Bagel")).toBe(0);
  });

  it("reserve decrements, and refuses over-reservation unchanged", () => {
    const stock = new InMemoryStockLedger({ Sourdough: 5 });
    stock.reserve("Sourdough", 2);
    expect(stock.available("Sourdough")).toBe(3);

    expect(() => stock.reserve("Sourdough", 4)).toThrowError(/available/);
    expect(stock.available("Sourdough")).toBe(3);
  });

  it("rejects invalid seed counts and blank seed names", () => {
    expect(() => new InMemoryStockLedger({ Sourdough: -1 })).toThrowError(RangeError);
    expect(() => new InMemoryStockLedger({ Sourdough: 1.5 })).toThrowError(RangeError);
    expect(() => new InMemoryStockLedger({ " ": 1 })).toThrowError(/must not be blank/);
  });
});

describe("Clocks (external ambient made visible)", () => {
  it("FixedClock holds and updates a validated minute of day", () => {
    const clock = new FixedClock(600);
    expect(clock.nowMinutes()).toBe(600);
    clock.setMinutes(720);
    expect(clock.nowMinutes()).toBe(720);

    expect(() => new FixedClock(-1)).toThrowError(RangeError);
    expect(() => new FixedClock(1440)).toThrowError(RangeError);
    expect(() => new FixedClock(1.5)).toThrowError(RangeError);
  });

  it("SystemClock reports a plausible minute of the real day", () => {
    const minutes = new SystemClock().nowMinutes();
    expect(Number.isInteger(minutes)).toBe(true);
    expect(minutes).toBeGreaterThanOrEqual(0);
    expect(minutes).toBeLessThanOrEqual(1439);
  });
});

describe("DemoPaymentGateway + MemoryReceiptPrinter (stand-ins)", () => {
  it("numbers charges sequentially and hands out copies", () => {
    const payment = new DemoPaymentGateway();
    expect(payment.charge(100)).toBe("PAY-1");
    expect(payment.charge(250)).toBe("PAY-2");
    (payment.charges as string[]).push("forged");
    expect(payment.charges).toEqual(["PAY-1", "PAY-2"]);
  });

  it("declines exactly once, then recovers; invalid amounts throw", () => {
    const payment = new DemoPaymentGateway();
    payment.declineNextCharge();
    expect(() => payment.charge(100)).toThrowError(/declined/);
    expect(payment.charges).toEqual([]);
    expect(payment.charge(100)).toBe("PAY-1");

    expect(() => payment.charge(-1)).toThrowError(RangeError);
    expect(() => payment.charge(1.5)).toThrowError(RangeError);
  });

  it("printer keeps lines and hands out copies", () => {
    const printer = new MemoryReceiptPrinter();
    printer.print("one");
    (printer.lines as string[]).push("forged");
    expect(printer.lines).toEqual(["one"]);
  });
});

describe("OrderDesk sequencing (refusals before side effects)", () => {
  it("happy path: charges, reserves, prints, returns the receipt", () => {
    const { desk, stock, payment, printer } = setup();

    const receipt = desk.placeOrder("Sourdough", 2, 900);

    expect(receipt).toBe("2 x Sourdough — 900 cents (payment PAY-1)");
    expect(stock.available("Sourdough")).toBe(3);
    expect(payment.charges).toEqual(["PAY-1"]);
    expect(printer.lines).toEqual([receipt]);
  });

  it("after the cutoff it refuses before payment, printing, or reserving", () => {
    const { desk, stock, payment, printer } = setup(720); // exactly at cutoff

    expect(() => desk.placeOrder("Croissant", 1, 400)).toThrowError(/closed/);
    expect(stock.available("Croissant")).toBe(2);
    expect(payment.charges).toEqual([]);
    expect(printer.lines).toEqual([]);
  });

  it("sold-out fiction: refuses before charging the customer", () => {
    const { desk, stock, payment, printer } = setup();

    expect(() => desk.placeOrder("Croissant", 3, 1200)).toThrowError(/available/);
    expect(stock.available("Croissant")).toBe(2);
    expect(payment.charges).toEqual([]);
    expect(printer.lines).toEqual([]);
  });

  it("declined payment leaves stock and printer untouched, then recovers", () => {
    const { desk, stock, payment, printer } = setup();
    payment.declineNextCharge();

    expect(() => desk.placeOrder("Sourdough", 1, 450)).toThrowError(/declined/);
    expect(stock.available("Sourdough")).toBe(5);
    expect(printer.lines).toEqual([]);

    const receipt = desk.placeOrder("Sourdough", 1, 450);
    expect(receipt).toContain("PAY-1");
    expect(stock.available("Sourdough")).toBe(4);
  });

  it("rejects invalid quantity/amount before touching collaborators", () => {
    const { desk, stock, payment, printer } = setup();

    expect(() => desk.placeOrder("Sourdough", 0, 100)).toThrowError(RangeError);
    expect(() => desk.placeOrder("Sourdough", 1.5, 100)).toThrowError(RangeError);
    expect(() => desk.placeOrder("Sourdough", 1, -1)).toThrowError(RangeError);
    expect(() => desk.placeOrder(" ", 1, 100)).toThrowError(/must not be blank/);

    expect(stock.available("Sourdough")).toBe(5);
    expect(payment.charges).toEqual([]);
    expect(printer.lines).toEqual([]);
  });

  it("rejects missing collaborators at construction", () => {
    const { stock } = setup();
    expect(
      () =>
        new OrderDesk(
          stock,
          null as unknown as FixedClock,
          new DemoPaymentGateway(),
          new MemoryReceiptPrinter(),
        ),
    ).toThrowError(/clock is required/);
  });
});
