import { Book } from "./book";

/**
 * The catalog contract: what a catalog promises its callers.
 * BookshopCatalog realizes it; other implementations may follow.
 */
export interface BookStore {
  addBook(book: Book): void;
  findByIsbn(isbn: string): Book | undefined;
}

/**
 * A bookshop catalog: AGGREGATION.
 *
 * The catalog holds references to books it does not own. A book can
 * live in several catalogs, be removed from this one, and be ordered
 * elsewhere — its lifecycle is independent of this whole.
 */
export class BookshopCatalog implements BookStore {
  #books: Book[] = [];

  public addBook(book: Book): void {
    if (book == null) {
      throw new Error("A book is required.");
    }

    const duplicate = this.#books.some(
      (existing) => existing.isbn.toLowerCase() === book.isbn.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`A book with ISBN "${book.isbn}" is already catalogued.`);
    }

    this.#books.push(book);
  }

  public findByIsbn(isbn: string): Book | undefined {
    const cleanIsbn = isbn.trim().toLowerCase();
    return this.#books.find(
      (book) => book.isbn.toLowerCase() === cleanIsbn,
    );
  }

  /**
   * Removes and returns the book. The book itself is unharmed:
   * aggregation means the part outlives its time in this whole.
   */
  public removeBook(isbn: string): Book | undefined {
    const cleanIsbn = isbn.trim().toLowerCase();
    const index = this.#books.findIndex(
      (book) => book.isbn.toLowerCase() === cleanIsbn,
    );

    if (index === -1) {
      return undefined;
    }

    return this.#books.splice(index, 1)[0];
  }

  /** Fresh array of the catalogued books (the books themselves are shared). */
  public get books(): readonly Book[] {
    return [...this.#books];
  }

  public get size(): number {
    return this.#books.length;
  }
}
