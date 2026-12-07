/**
 * One stocked item. Responsibility: its own identity and quantity.
 * Knows sku/name/on-hand; does sell/addStock under whole-number
 * guards; refuses overselling. Knows nothing of alerts or reports.
 */
export class StockItem {
  #sku: string;
  #name: string;
  #quantityOnHand: number;

  constructor(sku: string, name: string, quantityOnHand: number) {
    if (sku.trim().length === 0) {
      throw new Error("SKU must not be blank.");
    }

    if (name.trim().length === 0) {
      throw new Error("Item name must not be blank.");
    }

    if (!Number.isInteger(quantityOnHand) || quantityOnHand < 0) {
      throw new RangeError("Quantity on hand must be a whole number >= 0.");
    }

    this.#sku = sku.trim();
    this.#name = name.trim();
    this.#quantityOnHand = quantityOnHand;
  }

  public get sku(): string {
    return this.#sku;
  }

  public get name(): string {
    return this.#name;
  }

  public get quantityOnHand(): number {
    return this.#quantityOnHand;
  }

  public addStock(quantity: number): number {
    StockItem.requireWholePositive(quantity, "Restock quantity");
    this.#quantityOnHand += quantity;
    return this.#quantityOnHand;
  }

  public sell(quantity: number): number {
    StockItem.requireWholePositive(quantity, "Sale quantity");

    if (quantity > this.#quantityOnHand) {
      throw new Error(
        `Cannot sell ${quantity} of "${this.#sku}"; only ${this.#quantityOnHand} on hand.`,
      );
    }

    this.#quantityOnHand -= quantity;
    return this.#quantityOnHand;
  }

  private static requireWholePositive(quantity: number, label: string): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError(`${label} must be a positive whole number.`);
    }
  }
}
