import { Customer } from "./customer";
import { ParcelOrder } from "./parcel-order";
import type { DeliveryCourier } from "./delivery-courier";

/**
 * Fulfilment coordinator. One-hop messages only:
 * service -> order.shippingCity(), service -> courier.deliver(...),
 * service -> order.markFulfilled(). No chains through strangers.
 */
export class FulfilmentService {
  #orders: ParcelOrder[] = [];

  /** Registers a new order (the service creates what it holds). */
  public registerOrder(reference: string, customer: Customer): ParcelOrder {
    const order = new ParcelOrder(reference, customer);

    const duplicate = this.#orders.some(
      (existing) => existing.reference.toLowerCase() === order.reference.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`Order "${order.reference}" is already registered.`);
    }

    this.#orders.push(order);
    return order;
  }

  public findByReference(reference: string): ParcelOrder | undefined {
    const cleanReference = reference.trim().toLowerCase();
    return this.#orders.find(
      (order) => order.reference.toLowerCase() === cleanReference,
    );
  }

  /**
   * Delivers one pending order: ask the order where, hand that city
   * to the courier, then mark fulfilled. A throwing courier leaves
   * the order pending (fail-fast, nothing half-done).
   */
  public deliverOrder(reference: string, courier: DeliveryCourier): string {
    const order = this.#find(reference);

    if (courier == null) {
      throw new Error("A delivery courier is required.");
    }

    if (order.status !== "pending") {
      throw new Error(`Order "${order.reference}" is already fulfilled.`);
    }

    const receipt = courier.deliver(order.shippingCity(), order.reference);
    order.markFulfilled();
    return receipt;
  }

  #find(reference: string): ParcelOrder {
    const order = this.findByReference(reference);

    if (order === undefined) {
      throw new Error(`No order with reference "${reference.trim()}" exists.`);
    }

    return order;
  }
}
