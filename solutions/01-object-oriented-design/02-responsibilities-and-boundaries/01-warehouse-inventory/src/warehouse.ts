import { StockItem } from "./stock-item";

/**
 * The warehouse collection. Responsibilities: create and hold items
 * (Creator), find them by SKU, and answer collection questions
 * (low stock, total units). It sends no alerts itself.
 */
export class Warehouse {
  #items: StockItem[] = [];

  /** Registers a new item (the warehouse creates what it contains). */
  public registerItem(sku: string, name: string, quantityOnHand: number): StockItem {
    const item = new StockItem(sku, name, quantityOnHand);

    const duplicate = this.#items.some(
      (existing) => existing.sku.toLowerCase() === item.sku.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`An item with SKU "${item.sku}" is already registered.`);
    }

    this.#items.push(item);
    return item;
  }

  public get size(): number {
    return this.#items.length;
  }

  /** Fresh array of the registered items (objects shared on purpose). */
  public get items(): readonly StockItem[] {
    return [...this.#items];
  }

  public findBySku(sku: string): StockItem | undefined {
    const cleanSku = sku.trim().toLowerCase();
    return this.#items.find((item) => item.sku.toLowerCase() === cleanSku);
  }

  public lowStockItems(threshold: number): readonly StockItem[] {
    if (!Number.isInteger(threshold) || threshold < 0) {
      throw new RangeError("Low-stock threshold must be a whole number >= 0.");
    }

    return this.#items.filter((item) => item.quantityOnHand <= threshold);
  }

  public totalUnits(): number {
    return this.#items.reduce((sum, item) => sum + item.quantityOnHand, 0);
  }
}
