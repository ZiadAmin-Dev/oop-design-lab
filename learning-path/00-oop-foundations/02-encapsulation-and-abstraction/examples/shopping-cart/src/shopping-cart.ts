/**
 * A snapshot of one cart line, handed to callers.
 * Snapshots are copies: changing one never changes the cart.
 */
export interface CartLine {
  readonly name: string;
  readonly unitPrice: number;
  readonly quantity: number;
}

/** Internal mutable line. Callers never see this type. */
interface MutableLine {
  name: string;
  unitPrice: number;
  quantity: number;
}

/**
 * A shopping cart.
 *
 * The public surface is behavior: addItem, removeItem, and read-only
 * views (lines, total, totalItems, summary). How lines are stored
 * internally is hidden — callers depend on the behavior, not the storage.
 */
export class ShoppingCart {
  // STATIC counter (learning demo, as in Lesson 01): shared by the class.
  private static _createdCount = 0;

  /** How many carts have been created in this process (static). */
  public static get createdCount(): number {
    return ShoppingCart._createdCount;
  }

  // The protected internal state. Runtime-private (#), never handed out:
  // the lines getter below returns fresh copies every time.
  #lines: MutableLine[] = [];

  constructor() {
    ShoppingCart._createdCount++;
  }

  /** Defensive copies of the current lines — safe for callers to inspect. */
  public get lines(): readonly CartLine[] {
    return this.#lines.map((line) => ({
      name: line.name,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
    }));
  }

  /** Total price of all lines. Computed from state; cannot be assigned. */
  public get total(): number {
    return this.#lines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
  }

  /** Total number of units across all lines. */
  public get totalItems(): number {
    return this.#lines.reduce((sum, line) => sum + line.quantity, 0);
  }

  public addItem(name: string, unitPrice: number, quantity = 1): void {
    const cleanName = name.trim();

    if (cleanName.length === 0) {
      throw new Error("Item name must not be blank.");
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new RangeError("Unit price must be a finite number >= 0.");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError("Quantity must be a positive whole number.");
    }

    const existing = this.#lines.find((line) => line.name === cleanName);

    if (existing !== undefined) {
      if (existing.unitPrice !== unitPrice) {
        // Reject rather than silently repricing a line that already
        // exists: the cart is left exactly as it was.
        throw new Error(
          `Item "${cleanName}" is already in the cart at a different price.`,
        );
      }
      existing.quantity += quantity;
      return;
    }

    this.#lines.push({ name: cleanName, unitPrice, quantity });
  }

  public removeItem(name: string): void {
    const cleanName = name.trim();

    if (cleanName.length === 0) {
      throw new Error("Item name must not be blank.");
    }

    const index = this.#lines.findIndex((line) => line.name === cleanName);

    if (index === -1) {
      throw new Error(`Item "${cleanName}" is not in the cart.`);
    }

    this.#lines.splice(index, 1);
  }

  /** A human-readable summary, built from state without exposing it. */
  public summary(): string {
    if (this.#lines.length === 0) {
      return "Cart is empty.";
    }

    const rows = this.#lines.map(
      (line) => `${line.quantity} x ${line.name} @ ${line.unitPrice}`,
    );

    return [...rows, `Total: ${this.total}`].join("\n");
  }
}
