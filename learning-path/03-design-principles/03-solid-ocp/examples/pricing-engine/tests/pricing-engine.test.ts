import { describe, expect, it } from "vitest";
import {
  FixedAmountPromotion,
  PercentagePromotion,
  type PricingLine,
  type Promotion,
} from "../src/promotion";
import { BuyOneGetOneFreePromotion } from "../src/buy-one-get-one-promotion";
import { PricingEngine } from "../src/pricing-engine";

const basket: PricingLine[] = [
  { description: "Notebook", unitPrice: 10, quantity: 2 },
  { description: "Pen", unitPrice: 2.5, quantity: 4 },
]; // subtotal 30

describe("individual promotions (the variation)", () => {
  it("PercentagePromotion takes its percent of the subtotal", () => {
    const engine = new PricingEngine([new PercentagePromotion(10)]);
    const priced = engine.price(basket);

    expect(priced.subtotal).toBe(30);
    expect(priced.discounts).toEqual([{ promotion: "percentage", amount: 3 }]);
    expect(priced.total).toBeCloseTo(27);
  });

  it("FixedAmountPromotion takes its amount, capped at the subtotal", () => {
    const engine = new PricingEngine([new FixedAmountPromotion(500)]);
    const priced = engine.price(basket);

    expect(priced.discounts).toEqual([
      { promotion: "fixed-amount", amount: 30 },
    ]);
    expect(priced.total).toBe(0);
  });

  it("BuyOneGetOneFree frees the cheapest units — needs line detail, not subtotal", () => {
    const engine = new PricingEngine([new BuyOneGetOneFreePromotion()]);
    const priced = engine.price(basket);

    // Units: 10, 10, 2.5, 2.5, 2.5, 2.5 -> 3 free cheapest = 7.5
    expect(priced.discounts).toEqual([
      { promotion: "buy-one-get-one-free", amount: 7.5 },
    ]);
    expect(priced.total).toBeCloseTo(22.5);
  });

  it("validates percents and amounts at construction", () => {
    expect(() => new PercentagePromotion(101)).toThrowError(RangeError);
    expect(() => new PercentagePromotion(-1)).toThrowError(RangeError);
    expect(() => new FixedAmountPromotion(-5)).toThrowError(RangeError);
    expect(() => new FixedAmountPromotion(Number.NaN)).toThrowError(RangeError);
  });
});

describe("PricingEngine closed core", () => {
  it("applies promotions sequentially to the RUNNING subtotal and caps each", () => {
    const engine = new PricingEngine([
      new PercentagePromotion(10), // 30 -> 27 (discount 3)
      new FixedAmountPromotion(2), // 27 -> 25 (discount 2)
    ]);

    const priced = engine.price(basket);

    expect(priced.discounts).toEqual([
      { promotion: "percentage", amount: 3 },
      { promotion: "fixed-amount", amount: 2 },
    ]);
    expect(priced.total).toBeCloseTo(25);
  });

  it("caps a greedy promotion at what remains (engine-side defense)", () => {
    const greedy: Promotion = {
      name: () => "greedy",
      discountFor: () => 9999,
    };
    const engine = new PricingEngine([greedy, new PercentagePromotion(50)]);

    const priced = engine.price(basket);

    expect(priced.discounts).toEqual([{ promotion: "greedy", amount: 30 }]);
    expect(priced.total).toBe(0); // second promotion discounts 0 of 0: omitted
  });

  it("omits zero discounts from the breakdown", () => {
    const engine = new PricingEngine([new PercentagePromotion(0)]);
    const priced = engine.price(basket);

    expect(priced.discounts).toEqual([]);
    expect(priced.total).toBe(30);
  });

  it("accepts a brand-new promotion kind with zero engine edits (fake proof)", () => {
    const loyal = (discounts: number[]): Promotion => ({
      name: () => "loyal-half",
      discountFor: (_lines, runningSubtotal) => {
        discounts.push(runningSubtotal);
        return runningSubtotal / 2;
      },
    });
    const seen: number[] = [];
    const engine = new PricingEngine([loyal(seen)]);

    const priced = engine.price(basket);

    expect(priced.total).toBeCloseTo(15);
    expect(seen).toEqual([30]);
  });

  it("prices with no promotions as plain subtotal", () => {
    expect(new PricingEngine().price(basket)).toEqual({
      subtotal: 30,
      discounts: [],
      total: 30,
    });
  });
});

describe("PricingEngine validation (before any promotion runs)", () => {
  it("rejects empty baskets and invalid lines without asking promotions", () => {
    const calls: string[] = [];
    const recording: Promotion = {
      name: () => "recording",
      discountFor: () => {
        calls.push("called");
        return 1;
      },
    };
    const engine = new PricingEngine([recording]);

    expect(() => engine.price([])).toThrowError(/At least one/);
    expect(() =>
      engine.price([{ description: " ", unitPrice: 1, quantity: 1 }]),
    ).toThrowError(/must not be blank/);
    expect(() =>
      engine.price([{ description: "Pen", unitPrice: -1, quantity: 1 }]),
    ).toThrowError(RangeError);
    expect(() =>
      engine.price([{ description: "Pen", unitPrice: 1, quantity: 1.5 }]),
    ).toThrowError(RangeError);
    expect(calls).toEqual([]);
  });

  it("rejects null promotion entries and copies the caller's list", () => {
    expect(
      () => new PricingEngine([null as unknown as Promotion]),
    ).toThrowError(/must not be null/);

    const promotions: Promotion[] = [new PercentagePromotion(10)];
    const engine = new PricingEngine(promotions);
    promotions.push(new FixedAmountPromotion(5));

    expect(engine.price(basket).total).toBeCloseTo(27); // later push cannot reach in
  });
});
