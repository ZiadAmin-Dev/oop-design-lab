import { MenuItem } from "./menu-item";
import { NoDiscount, type DiscountPolicy } from "./discount-policy";

/** A snapshot of one order line, handed to callers as copies. */
export interface OrderLine {
  readonly item: MenuItem;
  readonly quantity: number;
}

interface MutableLine {
  item: MenuItem;
  quantity: number;
}

/**
 * One cafe order. Discovered responsibilities:
 *
 * - knows its lines and protects them (addItem is the only way in);
 * - knows its subtotal, and asks its DiscountPolicy collaborator
 *   how much discount applies (delegation, Lesson 04);
 * - knows its own lifecycle: a draft order accepts items, a submitted
 *   order is closed to changes and cannot be submitted again.
 */
export class Order {
  #lines: MutableLine[] = [];
  #discountPolicy: DiscountPolicy;
  #submitted = false;

  constructor(discountPolicy: DiscountPolicy = new NoDiscount()) {
    if (discountPolicy == null) {
      throw new Error("A discount policy is required.");
    }
    this.#discountPolicy = discountPolicy;
  }

  /** Defensive copies of the current lines. */
  public get lines(): readonly OrderLine[] {
    return this.#lines.map((line) => ({
      item: line.item,
      quantity: line.quantity,
    }));
  }

  public get isSubmitted(): boolean {
    return this.#submitted;
  }

  public get subtotal(): number {
    return this.#lines.reduce(
      (sum, line) => sum + line.item.price * line.quantity,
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

  public addItem(item: MenuItem, quantity = 1): void {
    if (this.#submitted) {
      throw new Error("A submitted order cannot be changed.");
    }

    if (item == null) {
      throw new Error("An item is required.");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError("Quantity must be a positive whole number.");
    }

    const existing = this.#lines.find((line) => line.item === item);

    if (existing !== undefined) {
      existing.quantity += quantity;
      return;
    }

    this.#lines.push({ item, quantity });
  }

  public submit(): void {
    if (this.#submitted) {
      throw new Error("This order has already been submitted.");
    }

    if (this.#lines.length === 0) {
      throw new Error("An empty order cannot be submitted.");
    }

    this.#submitted = true;
  }
}
