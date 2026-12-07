import { describe, expect, it } from "vitest";
import {
  FixedAmountDiscount,
  NoDiscount,
  PercentageDiscount,
  type DiscountPolicy,
} from "../src/discount-policy";
import { Checkout } from "../src/checkout";

function filledCheckout(policy?: DiscountPolicy): Checkout {
  const checkout = new Checkout(policy);
  checkout.addItem("Notebook", 10, 2);
  checkout.addItem("Pen", 2.5, 4);
  return checkout; // subtotal 30
}

describe("Checkout lines (stable core)", () => {
  it("computes subtotal and merges repeated items", () => {
    const checkout = filledCheckout();
    checkout.addItem("Pen", 2.5, 1);

    expect(checkout.subtotal).toBe(32.5);
    expect(checkout.lines).toHaveLength(2);
  });

  it("rejects invalid lines and repricing, unchanged", () => {
    const checkout = new Checkout();
    expect(() => checkout.addItem(" ", 1)).toThrowError(/must not be blank/);
    expect(() => checkout.addItem("Pen", -1)).toThrowError(RangeError);
    expect(() => checkout.addItem("Pen", 1, 0)).toThrowError(RangeError);
    expect(checkout.subtotal).toBe(0);

    checkout.addItem("Pen", 2, 1);
    expect(() => checkout.addItem("Pen", 3, 1)).toThrowError(/different price/);
  });

  it("hands out line copies callers cannot use to corrupt totals", () => {
    const checkout = filledCheckout();
    (checkout.lines as unknown as { quantity: number }[])[0]!.quantity = 99;
    expect(checkout.subtotal).toBe(30);
  });
});

describe("discount policies (variation point)", () => {
  it("NoDiscount leaves the total equal to the subtotal", () => {
    const checkout = filledCheckout(new NoDiscount());
    expect(checkout.discount).toBe(0);
    expect(checkout.total).toBe(30);
  });

  it("defaults to no discount when no policy is passed", () => {
    expect(filledCheckout().total).toBe(30);
  });

  it("PercentageDiscount takes its percent of the subtotal", () => {
    const checkout = filledCheckout(new PercentageDiscount(10));
    expect(checkout.discount).toBeCloseTo(3);
    expect(checkout.total).toBeCloseTo(27);
  });

  it("FixedAmountDiscount is capped at the subtotal (never negative total)", () => {
    const small = filledCheckout(new FixedAmountDiscount(5));
    expect(small.discount).toBe(5);
    expect(small.total).toBe(25);

    const huge = filledCheckout(new FixedAmountDiscount(500));
    expect(huge.discount).toBe(30);
    expect(huge.total).toBe(0);
  });

  it.each([-1, 101, Number.NaN])("PercentageDiscount rejects %s", (percent) => {
    expect(() => new PercentageDiscount(percent)).toThrowError(RangeError);
  });

  it.each([-5, Number.NaN])("FixedAmountDiscount rejects amount %s", (amount) => {
    expect(() => new FixedAmountDiscount(amount)).toThrowError(RangeError);
  });

  it("accepts a brand-new promotion with zero Checkout changes (fake policy)", () => {
    const seen: number[] = [];
    const buyOneGetOneBoring: DiscountPolicy = {
      discountFor: (subtotal) => {
        seen.push(subtotal);
        return 4; // any rule at all, behind the same contract
      },
    };

    const checkout = filledCheckout(buyOneGetOneBoring);
    expect(checkout.discount).toBe(4);
    expect(checkout.total).toBe(26);
    // discount getter + total getter each delegate once (computed views)
    expect(seen).toEqual([30, 30]);
  });

  it("rejects a null policy at construction (JS callers)", () => {
    expect(
      () => new Checkout(null as unknown as DiscountPolicy),
    ).toThrowError(/policy is required/);
  });
});
