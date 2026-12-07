/**
 * Collaborator contract: how much discount a subtotal earns.
 * The Order depends on this interface, never on a concrete policy.
 */
export interface DiscountPolicy {
  discountFor(subtotal: number): number;
}

/** No discount: the default collaborator. */
export class NoDiscount implements DiscountPolicy {
  public discountFor(_subtotal: number): number {
    return 0;
  }
}

/** A percentage discount, validated to a sane range. */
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
