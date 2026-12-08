import { requireNonBlankText, requireWholeNonNegative } from "./validation";

/**
 * Stock knowledge the counter needs. The *concept* is business;
 * this in-memory implementation is infrastructure (a database
 * ledger could stand behind the same contract — Lesson §2.4).
 */
export interface StockLedger {
  available(itemName: string): number;
  reserve(itemName: string, quantity: number): void;
}

/** Default ledger used here: counts held in a Map (stable stdlib leaf). */
export class InMemoryStockLedger implements StockLedger {
  #stock: Map<string, number>;

  constructor(initialStock: Readonly<Record<string, number>>) {
    this.#stock = new Map();

    for (const [itemName, quantity] of Object.entries(initialStock)) {
      const cleanName = requireNonBlankText(itemName, "Item name");
      requireWholeNonNegative(quantity, `Stock for "${cleanName}"`);
      this.#stock.set(cleanName, quantity);
    }
  }

  public available(itemName: string): number {
    return this.#stock.get(itemName.trim()) ?? 0;
  }

  public reserve(itemName: string, quantity: number): void {
    const cleanName = requireNonBlankText(itemName, "Item name");
    requireWholeNonNegative(quantity, "Quantity");

    const remaining = this.available(cleanName);

    if (quantity > remaining) {
      throw new Error(
        `Only ${remaining} x "${cleanName}" available; cannot reserve ${quantity}.`,
      );
    }

    this.#stock.set(cleanName, remaining - quantity);
  }
}
