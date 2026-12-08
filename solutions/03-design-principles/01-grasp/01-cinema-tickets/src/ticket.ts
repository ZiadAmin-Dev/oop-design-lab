export type TicketCategory = "standard" | "premium";

/**
 * One sold ticket: a fact object created by Screening (Creator).
 * Validates its own code/category/price; exposes no setters.
 */
export class Ticket {
  #code: string;
  #category: TicketCategory;
  #price: number;

  constructor(code: string, category: TicketCategory, price: number) {
    if (code.trim().length === 0) {
      throw new Error("Ticket code must not be blank.");
    }

    if (category !== "standard" && category !== "premium") {
      throw new Error('Ticket category must be "standard" or "premium".');
    }

    if (!Number.isFinite(price) || price < 0) {
      throw new RangeError("Ticket price must be a finite number >= 0.");
    }

    this.#code = code.trim();
    this.#category = category;
    this.#price = price;
  }

  public get code(): string {
    return this.#code;
  }

  public get category(): TicketCategory {
    return this.#category;
  }

  public get price(): number {
    return this.#price;
  }
}
