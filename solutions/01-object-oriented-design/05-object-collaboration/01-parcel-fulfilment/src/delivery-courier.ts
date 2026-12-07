/**
 * Collaborator contract for physical delivery.
 * The service depends on this promise, never on a concrete courier.
 */
export interface DeliveryCourier {
  deliver(city: string, reference: string): string;
}

/** Default courier: van delivery with a receipt string. */
export class VanCourier implements DeliveryCourier {
  public deliver(city: string, reference: string): string {
    if (city.trim().length === 0) {
      throw new Error("Delivery city must not be blank.");
    }
    if (reference.trim().length === 0) {
      throw new Error("Order reference must not be blank.");
    }

    return `Delivered ${reference.trim()} to ${city.trim()} by van`;
  }
}
