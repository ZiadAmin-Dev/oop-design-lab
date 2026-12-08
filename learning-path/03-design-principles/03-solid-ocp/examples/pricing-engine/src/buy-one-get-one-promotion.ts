import type { PricingLine, Promotion } from "./promotion";

/**
 * Buy-one-get-one-free (simplified teaching rule):
 * for every pair of units, the cheapest unit in the basket is free.
 *
 * This kind is impossible to express from subtotal alone — which is
 * exactly why the Promotion contract receives the lines.
 */
export class BuyOneGetOneFreePromotion implements Promotion {
  public name(): string {
    return "buy-one-get-one-free";
  }

  public discountFor(lines: readonly PricingLine[], _runningSubtotal: number): number {
    const unitPrices: number[] = [];

    for (const line of lines) {
      for (let i = 0; i < line.quantity; i += 1) {
        unitPrices.push(line.unitPrice);
      }
    }

    unitPrices.sort((a, b) => a - b);

    const freeUnits = Math.floor(unitPrices.length / 2);
    return unitPrices
      .slice(0, freeUnits)
      .reduce((sum, price) => sum + price, 0);
  }
}
