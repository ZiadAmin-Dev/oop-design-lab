import type { Warehouse } from "./warehouse";
import type { StockAlerter } from "./stock-alerter";

/**
 * Small use-case coordinator. Its only jobs: run the low-stock check
 * workflow (find → compare → alert exactly once when low) and pass
 * restocks through to the item. It stores no items and decides no
 * quantities.
 */
export class StockService {
  #warehouse: Warehouse;
  #alerter: StockAlerter;
  #lowStockThreshold: number;

  constructor(warehouse: Warehouse, alerter: StockAlerter, lowStockThreshold: number) {
    if (warehouse == null) {
      throw new Error("A warehouse is required.");
    }
    if (alerter == null) {
      throw new Error("A stock alerter is required.");
    }
    if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
      throw new RangeError("Low-stock threshold must be a whole number >= 0.");
    }

    this.#warehouse = warehouse;
    this.#alerter = alerter;
    this.#lowStockThreshold = lowStockThreshold;
  }

  /** Returns true when an alert was sent for this SKU. */
  public checkLowStock(sku: string): boolean {
    const item = this.#warehouse.findBySku(sku);

    if (item === undefined) {
      throw new Error(`No item with SKU "${sku.trim()}" is registered.`);
    }

    if (item.quantityOnHand > this.#lowStockThreshold) {
      return false;
    }

    this.#alerter.alert(
      `Low stock: ${item.sku} (${item.quantityOnHand} left)`,
    );
    return true;
  }

  /** Restocks a registered item; returns its new on-hand quantity. */
  public receiveStock(sku: string, quantity: number): number {
    const item = this.#warehouse.findBySku(sku);

    if (item === undefined) {
      throw new Error(`No item with SKU "${sku.trim()}" is registered.`);
    }

    return item.addStock(quantity);
  }
}
