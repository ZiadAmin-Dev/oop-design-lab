import type { PricingLine, Promotion } from "./promotion";

/** One applied discount in a price breakdown. */
export interface AppliedDiscount {
  readonly promotion: string;
  readonly amount: number;
}

/** Full pricing outcome for a basket. */
export interface PriceBreakdown {
  readonly subtotal: number;
  readonly discounts: readonly AppliedDiscount[];
  readonly total: number;
}

/**
 * The closed core: validate lines, apply promotions in order to a
 * running subtotal, cap each discount at what remains, total up.
 *
 * Closed for modification: new promotion kinds arrive as new
 * Promotion implementations passed at assembly — this class's
 * logic (validation, sequencing, capping, totaling) never changes
 * when a kind is added. Tests prove it with a fake promotion.
 */
export class PricingEngine {
  #promotions: Promotion[];

  constructor(promotions: Promotion[] = []) {
    if (promotions == null) {
      throw new Error("Promotions list is required (may be empty).");
    }

    if (promotions.some((promotion) => promotion == null)) {
      throw new Error("Promotions must not be null.");
    }

    this.#promotions = [...promotions];
  }

  public price(lines: readonly PricingLine[]): PriceBreakdown {
    const validated = PricingEngine.validateLines(lines);
    const subtotal = validated.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );

    let running = subtotal;
    const discounts: AppliedDiscount[] = [];

    for (const promotion of this.#promotions) {
      const rawDiscount = promotion.discountFor(validated, running);
      const amount = Math.min(Math.max(rawDiscount, 0), running);

      if (amount > 0) {
        discounts.push({ promotion: promotion.name(), amount });
        running -= amount;
      }
    }

    return { subtotal, discounts, total: running };
  }

  private static validateLines(
    lines: readonly PricingLine[],
  ): readonly PricingLine[] {
    if (lines == null || lines.length === 0) {
      throw new Error("At least one priced line is required.");
    }

    return lines.map((line) => {
      if (line.description.trim().length === 0) {
        throw new Error("Line description must not be blank.");
      }

      if (!Number.isFinite(line.unitPrice) || line.unitPrice < 0) {
        throw new RangeError("Line unit price must be a finite number >= 0.");
      }

      if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
        throw new RangeError("Line quantity must be a positive whole number.");
      }

      // Snapshot copy: policies receive data they cannot mutate back.
      return {
        description: line.description.trim(),
        unitPrice: line.unitPrice,
        quantity: line.quantity,
      };
    });
  }
}
