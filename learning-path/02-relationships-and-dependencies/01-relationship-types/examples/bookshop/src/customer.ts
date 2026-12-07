import type { Order } from "./order";

/**
 * A bookshop customer: ASSOCIATED with orders, bidirectionally.
 *
 * Customers exist independently of any order. placeOrder maintains
 * BOTH sides of the link (customer knows its orders, each order
 * knows its customer) so neither side can drift out of sync
 * through the public API.
 */
export class Customer {
  #name: string;
  #orders: Order[] = [];

  constructor(name: string) {
    if (name.trim().length === 0) {
      throw new Error("Customer name must not be blank.");
    }
    this.#name = name.trim();
  }

  public get name(): string {
    return this.#name;
  }

  /** Fresh copy of this customer's orders (the orders are shared). */
  public get orders(): readonly Order[] {
    return [...this.#orders];
  }

  /** Places an order: links this customer and the order, both ways. */
  public placeOrder(order: Order): void {
    if (order == null) {
      throw new Error("An order is required.");
    }

    order.attachCustomer(this); // keeps both sides consistent
  }

  /** Called by Order.attachCustomer to complete the link. */
  public registerOrder(order: Order): void {
    if (!this.#orders.includes(order)) {
      this.#orders.push(order);
    }
  }
}
