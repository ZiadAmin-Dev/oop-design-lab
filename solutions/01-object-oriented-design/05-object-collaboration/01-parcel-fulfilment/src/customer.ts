/**
 * A parcel customer. Owns exactly: name and city.
 * Others ask the customer (shippingCity) instead of reaching
 * through orders into customer internals.
 */
export class Customer {
  #name: string;
  #city: string;

  constructor(name: string, city: string) {
    if (name.trim().length === 0) {
      throw new Error("Customer name must not be blank.");
    }
    if (city.trim().length === 0) {
      throw new Error("Customer city must not be blank.");
    }

    this.#name = name.trim();
    this.#city = city.trim();
  }

  public get name(): string {
    return this.#name;
  }

  public shippingCity(): string {
    return this.#city;
  }
}
