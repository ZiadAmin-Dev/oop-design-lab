/** One priced line as handed to promotions (immutable snapshot). */
export interface PricingLine {
  readonly description: string;
  readonly unitPrice: number;
  readonly quantity: number;
}

/**
 * The OCP variation point: one promotion kind.
 *
 * Contract carries the LINE DETAIL (not just a subtotal) because
 * promotions legitimately differ in what they need: percentages use
 * subtotal, buy-one-get-one needs unit prices and quantities.
 * A contract designed too narrowly freezes out future kinds.
 */
export interface Promotion {
  name(): string;
  discountFor(lines: readonly PricingLine[], runningSubtotal: number): number;
}

/** Percentage off the running subtotal. */
export class PercentagePromotion implements Promotion {
  #percent: number;

  constructor(percent: number) {
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new RangeError("Promotion percent must be between 0 and 100.");
    }
    this.#percent = percent;
  }

  public name(): string {
    return "percentage";
  }

  public discountFor(_lines: readonly PricingLine[], runningSubtotal: number): number {
    return runningSubtotal * (this.#percent / 100);
  }
}

/** Fixed amount off, capped at the running subtotal by this policy. */
export class FixedAmountPromotion implements Promotion {
  #amount: number;

  constructor(amount: number) {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new RangeError("Promotion amount must be a finite number >= 0.");
    }
    this.#amount = amount;
  }

  public name(): string {
    return "fixed-amount";
  }

  public discountFor(_lines: readonly PricingLine[], runningSubtotal: number): number {
    return Math.min(this.#amount, runningSubtotal);
  }
}
