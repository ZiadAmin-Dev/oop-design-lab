import { NoDiscount, type DiscountPolicy } from "./discount-policy";

/** Snapshot of one checkout line, handed to callers as copies. */
export interface CheckoutLine {
  readonly description: string;
  readonly unitPrice: number;
  readonly quantity: number;
}

interface MutableLine {
  description: string;
  unitPrice: number;
  quantity: number;
}

/**
 * A checkout: lines (its own state) plus a discount POLICY
 * collaborator (the volatile part, injected).
 *
 * Adding a promotion means passing a new policy at construction.
 * This class's rules — line guards, subtotal — never change.
 */
export class Checkout {
  #lines: MutableLine[] = [];
  #discountPolicy: DiscountPolicy;

  constructor(discountPolicy: DiscountPolicy = new NoDiscount()) {
    if (discountPolicy == null) {
      throw new Error("A discount policy is required.");
    }
    this.#discountPolicy = discountPolicy;
  }

  /** Defensive copies of the current lines. */
  public get lines(): readonly CheckoutLine[] {
    return this.#lines.map((line) => ({
      description: line.description,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
    }));
  }

  public get subtotal(): number {
    return this.#lines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
  }

  /** Discount for the current subtotal, delegated to the policy. */
  public get discount(): number {
    return this.#discountPolicy.discountFor(this.subtotal);
  }

  public get total(): number {
    return this.subtotal - this.discount;
  }

  public addItem(description: string, unitPrice: number, quantity = 1): void {
    const cleanDescription = description.trim();

    if (cleanDescription.length === 0) {
      throw new Error("Item description must not be blank.");
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new RangeError("Unit price must be a finite number >= 0.");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError("Quantity must be a positive whole number.");
    }

    const existing = this.#lines.find(
      (line) => line.description === cleanDescription,
    );

    if (existing !== undefined) {
      if (existing.unitPrice !== unitPrice) {
        throw new Error(
          `Line "${cleanDescription}" already exists at a different price.`,
        );
      }
      existing.quantity += quantity;
      return;
    }

    this.#lines.push({ description: cleanDescription, unitPrice, quantity });
  }
}
