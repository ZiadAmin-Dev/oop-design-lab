import type { Order } from "./order";

/**
 * Persistence boundary (Indirection): callers depend on this
 * contract, never on how orders are stored.
 */
export interface OrderRepository {
  save(order: Order): void;
  findById(orderId: string): Order | undefined;
}

/** Default repository used here: orders held in memory. */
export class InMemoryOrderRepository implements OrderRepository {
  #orders: Order[] = [];

  public save(order: Order): void {
    if (order == null) {
      throw new Error("An order is required.");
    }

    const duplicate = this.#orders.some(
      (existing) => existing.orderId === order.orderId,
    );

    if (duplicate) {
      throw new Error(`Order "${order.orderId}" is already saved.`);
    }

    this.#orders.push(order);
  }

  public findById(orderId: string): Order | undefined {
    return this.#orders.find((order) => order.orderId === orderId.trim());
  }

  public get size(): number {
    return this.#orders.length;
  }
}
