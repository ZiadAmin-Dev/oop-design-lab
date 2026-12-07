import { describe, expect, it } from "vitest";
import {
  ExpressShippingPolicy,
  StandardShippingPolicy,
  type ShippingRatePolicy,
} from "../src/shipping-rate-policy";
import { QuoteService } from "../src/quote-service";

function defaultService(): QuoteService {
  return new QuoteService([
    new StandardShippingPolicy(),
    new ExpressShippingPolicy(),
  ]);
}

describe("StandardShippingPolicy", () => {
  it("prices base + per-kg + per-km with defaults", () => {
    // 5 + 1*2 + 0.05*100 = 12
    expect(new StandardShippingPolicy().priceFor(2, 100)).toBeCloseTo(12);
  });

  it("honours custom rates", () => {
    const policy = new StandardShippingPolicy(10, 2, 0.1);
    expect(policy.priceFor(3, 50)).toBeCloseTo(21); // 10 + 6 + 5
    expect(policy.optionName()).toBe("standard");
  });

  it.each([-1, Number.NaN])("rejects invalid base fee %s", (fee) => {
    expect(() => new StandardShippingPolicy(fee)).toThrowError(RangeError);
  });
});

describe("ExpressShippingPolicy", () => {
  it("multiplies its standard-shaped price", () => {
    // (8 + 1.5*2 + 0.08*100) * 1.8 = 19 * 1.8 = 34.2
    expect(new ExpressShippingPolicy().priceFor(2, 100)).toBeCloseTo(34.2);
  });

  it("rejects a non-positive multiplier", () => {
    expect(() => new ExpressShippingPolicy(8, 1.5, 0.08, 0)).toThrowError(
      RangeError,
    );
  });
});

describe("QuoteService (stable coordinator)", () => {
  it("quotes every policy cheapest-first", () => {
    const quotes = defaultService().quote(2, 100);

    expect(quotes.map((q) => q.option)).toEqual(["standard", "express"]);
    expect(quotes[0]!.price).toBeCloseTo(12);
    expect(quotes[1]!.price).toBeCloseTo(34.2);
  });

  it("picks the cheapest quote", () => {
    expect(defaultService().cheapestQuote(2, 100).option).toBe("standard");
  });

  it("sorts by price, not by policy order", () => {
    const service = new QuoteService([
      new ExpressShippingPolicy(),
      new StandardShippingPolicy(),
    ]);

    expect(service.quote(1, 10).map((q) => q.option)).toEqual([
      "standard",
      "express",
    ]);
  });

  it("validates the parcel before asking any policy", () => {
    const calls: string[] = [];
    const recording: ShippingRatePolicy = {
      optionName: () => "recording",
      priceFor: () => {
        calls.push("called");
        return 1;
      },
    };
    const service = new QuoteService([recording]);

    expect(() => service.quote(0, 10)).toThrowError(RangeError);
    expect(() => service.quote(1, -5)).toThrowError(RangeError);
    expect(() => service.quote(Number.NaN, 10)).toThrowError(RangeError);
    expect(calls).toEqual([]);
  });

  it("accepts a brand-new carrier policy with zero service changes", () => {
    const carrierPigeonExpress: ShippingRatePolicy = {
      optionName: () => "pigeon-express",
      priceFor: (weightKg) => 20 + weightKg, // pigeons charge per kg, no distance fee
    };
    const service = new QuoteService([
      new StandardShippingPolicy(),
      carrierPigeonExpress,
    ]);

    const quotes = service.quote(2, 100);
    expect(quotes.map((q) => q.option)).toEqual(["standard", "pigeon-express"]);
    expect(quotes[1]!.price).toBe(22);
  });

  it("rejects empty/null policy lists and copies the caller's array", () => {
    expect(() => new QuoteService([])).toThrowError(/At least one/);
    expect(
      () => new QuoteService([null as unknown as ShippingRatePolicy]),
    ).toThrowError(/must not be null/);

    const policies: ShippingRatePolicy[] = [new StandardShippingPolicy()];
    const service = new QuoteService(policies);
    policies.push(new ExpressShippingPolicy());

    expect(service.quote(1, 1)).toHaveLength(1); // caller's later push cannot reach in
  });
});
