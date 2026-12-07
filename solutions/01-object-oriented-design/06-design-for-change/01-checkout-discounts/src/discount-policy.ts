/**
 * The variation point: how much discount a subtotal earns.
 * Marketing changes these rules; Checkout must not.
 */
export interface DiscountPolicy {
  discountFor(subtotal: number): number;
}

/** No discount — the default when no promotion applies. */
export class NoDiscount implements DiscountPolicy {
  public discountFor(_subtotal: number): number {
    return 0;
  }
}

/** Percentage off, validated to a sane 0–100 range. */
export class PercentageDiscount implements DiscountPolicy {
  #percent: number;

  constructor(percent: number) {
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new RangeError("Discount percent must be between 0 and 100.");
    }
    this.#percent = percent;
  }

  public discountFor(subtotal: number): number {
    return subtotal * (this.#percent / 100);
  }
}

/**
 * Fixed amount off, capped at the subtotal: a discount can never
 * make a total negative, whatever the subtotal happens to be.
 */
export class FixedAmountDiscount implements DiscountPolicy {
  #amount: number;

  constructor(amount: number) {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new RangeError("Discount amount must be a finite number >= 0.");
    }
    this.#amount = amount;
  }

  public discountFor(subtotal: number): number {
    return Math.min(this.#amount, subtotal);
  }
}
