/**
 * One menu item: a simple value-like object discovered from the
 * requirements ("a latte costs 4"). It knows its name and price,
 * and protects both: they cannot be assigned from outside.
 */
export class MenuItem {
  #name: string;
  #price: number;

  constructor(name: string, price: number) {
    if (name.trim().length === 0) {
      throw new Error("Menu item name must not be blank.");
    }

    if (!Number.isFinite(price) || price < 0) {
      throw new RangeError("Menu item price must be a finite number >= 0.");
    }

    this.#name = name.trim();
    this.#price = price;
  }

  public get name(): string {
    return this.#name;
  }

  public get price(): number {
    return this.#price;
  }
}
