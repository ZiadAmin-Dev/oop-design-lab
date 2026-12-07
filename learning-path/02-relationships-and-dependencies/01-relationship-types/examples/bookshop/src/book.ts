/**
 * One book: an AGGREGATED part in this lesson.
 *
 * A Book exists independently of any catalog or order line that
 * references it. Removing it from a catalog, or from an order,
 * cannot harm the book itself — its lifecycle is its own.
 */
export class Book {
  #isbn: string;
  #title: string;
  #price: number;

  constructor(isbn: string, title: string, price: number) {
    if (isbn.trim().length === 0) {
      throw new Error("Book ISBN must not be blank.");
    }

    if (title.trim().length === 0) {
      throw new Error("Book title must not be blank.");
    }

    if (!Number.isFinite(price) || price < 0) {
      throw new RangeError("Book price must be a finite number >= 0.");
    }

    this.#isbn = isbn.trim();
    this.#title = title.trim();
    this.#price = price;
  }

  public get isbn(): string {
    return this.#isbn;
  }

  public get title(): string {
    return this.#title;
  }

  public get price(): number {
    return this.#price;
  }
}
