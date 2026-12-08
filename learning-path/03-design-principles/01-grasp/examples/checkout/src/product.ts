/**
 * A purchasable product: facts only (Information Expert for its
 * own name and price). No behavior beyond validating its facts.
 */
export class Product {
  #sku: string;
  #name: string;
  #price: number;

  constructor(sku: string, name: string, price: number) {
    if (sku.trim().length === 0) {
      throw new Error("Product SKU must not be blank.");
    }
    if (name.trim().length === 0) {
      throw new Error("Product name must not be blank.");
    }
    if (!Number.isFinite(price) || price < 0) {
      throw new RangeError("Product price must be a finite number >= 0.");
    }

    this.#sku = sku.trim();
    this.#name = name.trim();
    this.#price = price;
  }

  public get sku(): string {
    return this.#sku;
  }

  public get name(): string {
    return this.#name;
  }

  public get price(): number {
    return this.#price;
  }
}
