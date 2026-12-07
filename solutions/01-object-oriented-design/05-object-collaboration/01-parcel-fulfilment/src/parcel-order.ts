import { Customer } from "./customer";

export type ParcelStatus = "pending" | "fulfilled";

/**
 * One parcel order. Collaboration boundary: callers ask the ORDER
 * for its shipping city; the order asks its customer. Nobody writes
 * order.customer.shippingCity() chains through strangers.
 */
export class ParcelOrder {
  #reference: string;
  #customer: Customer;
  #status: ParcelStatus = "pending";

  constructor(reference: string, customer: Customer) {
    if (reference.trim().length === 0) {
      throw new Error("Order reference must not be blank.");
    }
    if (customer == null) {
      throw new Error("A customer is required.");
    }

    this.#reference = reference.trim();
    this.#customer = customer;
  }

  public get reference(): string {
    return this.#reference;
  }

  public get status(): ParcelStatus {
    return this.#status;
  }

  /** Demeter-friendly: one hop to the order, which asks its customer. */
  public shippingCity(): string {
    return this.#customer.shippingCity();
  }

  public markFulfilled(): void {
    if (this.#status !== "pending") {
      throw new Error(`Order "${this.#reference}" is already fulfilled.`);
    }
    this.#status = "fulfilled";
  }
}
