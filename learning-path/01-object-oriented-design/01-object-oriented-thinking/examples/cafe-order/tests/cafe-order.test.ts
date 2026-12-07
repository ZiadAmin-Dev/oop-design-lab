import { describe, expect, it } from "vitest";
import { MenuItem } from "../src/menu-item";
import {
  NoDiscount,
  PercentageDiscount,
  type DiscountPolicy,
} from "../src/discount-policy";
import { Order } from "../src/order";
import { PlainTextReceiptPrinter } from "../src/receipt-printer";
import type { ReceiptPrinter } from "../src/receipt-printer";

const latte = new MenuItem("Latte", 4);
const croissant = new MenuItem("Croissant", 3);

function filledOrder(policy?: DiscountPolicy): Order {
  const order = new Order(policy);
  order.addItem(latte, 2);
  order.addItem(croissant, 1);
  return order;
}

describe("MenuItem", () => {
  it("holds a trimmed name and a price", () => {
    const item = new MenuItem("  Latte ", 4);
    expect(item.name).toBe("Latte");
    expect(item.price).toBe(4);
  });

  it("rejects a blank name", () => {
    expect(() => new MenuItem("   ", 4)).toThrowError(/must not be blank/);
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid price %s",
    (price) => {
      expect(() => new MenuItem("Latte", price)).toThrowError(RangeError);
    },
  );

  it("cannot be assigned from outside at run time", () => {
    const item = new MenuItem("Latte", 4);
    const writable = item as { price: number };
    expect(() => {
      writable.price = 0;
    }).toThrowError(TypeError);
    expect(item.price).toBe(4);
  });
});

describe("Order pricing through collaboration", () => {
  it("computes subtotal and total with no discount by default", () => {
    const order = filledOrder();

    expect(order.subtotal).toBe(11);
    expect(order.discount).toBe(0);
    expect(order.total).toBe(11);
  });

  it("delegates the discount amount to its policy collaborator", () => {
    const seen: number[] = [];
    const recording: DiscountPolicy = {
      discountFor(subtotal: number): number {
        seen.push(subtotal);
        return 2;
      },
    };
    const order = filledOrder(recording);

    expect(order.total).toBe(9);
    expect(seen).toEqual([11]);
  });

  it("applies a percentage discount policy", () => {
    const order = filledOrder(new PercentageDiscount(10));

    expect(order.discount).toBeCloseTo(1.1);
    expect(order.total).toBeCloseTo(9.9);
  });

  it("merges repeated adds of the same item instance", () => {
    const order = new Order();
    order.addItem(latte, 1);
    order.addItem(latte, 2);

    expect(order.lines).toHaveLength(1);
    expect(order.lines[0]!.quantity).toBe(3);
  });
});

describe("Order behavior and lifecycle", () => {
  it("rejects invalid quantities and leaves the order unchanged", () => {
    const order = new Order();
    expect(() => order.addItem(latte, 0)).toThrowError(RangeError);
    expect(() => order.addItem(latte, 1.5)).toThrowError(RangeError);
    expect(order.lines).toEqual([]);
  });

  it("rejects submitting an empty order", () => {
    expect(() => new Order().submit()).toThrowError(/empty order/);
  });

  it("closes the order on submit: no more items, no second submit", () => {
    const order = filledOrder();

    order.submit();

    expect(order.isSubmitted).toBe(true);
    expect(() => order.addItem(latte, 1)).toThrowError(/cannot be changed/);
    expect(() => order.submit()).toThrowError(/already been submitted/);
  });

  it("protects its lines: mutating a returned copy does not change totals", () => {
    const order = filledOrder();
    const snapshot = order.lines as unknown as { quantity: number }[];
    snapshot[0]!.quantity = 99;

    expect(order.subtotal).toBe(11);
  });

  it("rejects a null discount policy at construction (JS callers)", () => {
    expect(
      () => new Order(null as unknown as DiscountPolicy),
    ).toThrowError(/policy is required/);
  });
});

describe("discount policies", () => {
  it("NoDiscount always returns zero", () => {
    expect(new NoDiscount().discountFor(999)).toBe(0);
  });

  it.each([-1, 101, Number.NaN])(
    "PercentageDiscount rejects percent %s",
    (percent) => {
      expect(() => new PercentageDiscount(percent)).toThrowError(RangeError);
    },
  );
});

describe("receipt printing as a collaborator", () => {
  it("prints lines, subtotal, discount, and total", () => {
    const receipt = new PlainTextReceiptPrinter().print(
      filledOrder(new PercentageDiscount(10)),
    );

    expect(receipt).toContain("2 x Latte @ 4");
    expect(receipt).toContain("Subtotal: 11");
    expect(receipt).toContain("Total: 9.9");
  });

  it("uses whatever printer collaborator it is handed", () => {
    const fake: ReceiptPrinter = { print: () => "<<receipt>>" };
    const order = filledOrder();

    order.submit();
    expect(fake.print(order)).toBe("<<receipt>>");
  });
});
