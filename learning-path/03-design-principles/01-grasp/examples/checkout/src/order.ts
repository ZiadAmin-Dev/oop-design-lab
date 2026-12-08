import { Product } from "./product";

/** Snapshot of one order line, handed to callers as copies. */
export interface OrderLineView {
  readonly sku: string;
  readonly name: string;
  readonly quantity: number;
}

interface MutableLine {
  product: Product;
  quantity: number;
}

/**
 * One customer order.
 *
 * GRASP assignments embodied here:
 * - Creator: the order creates the lines it contains (addLine);
 * - Information Expert: the order computes its own subtotal from
 *   the lines it owns;
 * - lifecycle owner: place() is open -> placed, exactly once,
 *   and empty orders refuse.
 */
export class Order {
  #orderId: string;
  #customerName: string;
  #lines: MutableLine[] = [];
  #placed = false;

  constructor(orderId: string, customerName: string) {
    if (orderId.trim().length === 0) {
      throw new Error("Order id must not be blank.");
    }
    if (customerName.trim().length === 0) {
      throw new Error("Customer name must not be blank.");
    }

    this.#orderId = orderId.trim();
    this.#customerName = customerName.trim();
  }

  public get orderId(): string {
    return this.#orderId;
  }

  public get customerName(): string {
    return this.#customerName;
  }

  public get isPlaced(): boolean {
    return this.#placed;
  }

  /** Defensive snapshots of this order's own lines. */
  public get lines(): readonly OrderLineView[] {
    return this.#lines.map((line) => ({
      sku: line.product.sku,
      name: line.product.name,
      quantity: line.quantity,
    }));
  }

  /** Expert answer: computed from the lines this order owns. */
  public get subtotal(): number {
    return this.#lines.reduce(
      (sum, line) => sum + line.product.price * line.quantity,
      0,
    );
  }

  public addLine(product: Product, quantity = 1): void {
    if (this.#placed) {
      throw new Error("A placed order cannot be changed.");
    }

    if (product == null) {
      throw new Error("A product is required.");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError("Quantity must be a positive whole number.");
    }

    const existing = this.#lines.find((line) => line.product === product);

    if (existing !== undefined) {
      existing.quantity += quantity;
      return;
    }

    this.#lines.push({ product, quantity });
  }

  /**
   * Precondition check without committing: lets coordinators refuse
   * before spending work (e.g. charging) on an unplaceable order.
   * place() still re-checks — the order remains the sole authority.
   */
  public assertCanBePlaced(): void {
    if (this.#placed) {
      throw new Error(`Order "${this.#orderId}" has already been placed.`);
    }

    if (this.#lines.length === 0) {
      throw new Error("An empty order cannot be placed.");
    }
  }

  /** Places the order: non-empty, exactly once. */
  public place(): void {
    this.assertCanBePlaced();
    this.#placed = true;
  }
}
