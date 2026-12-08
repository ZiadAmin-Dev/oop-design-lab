import { Book } from "./book";

/**
 * Catalog storage contract (Indirection): the desk depends on this
 * promise, never on how books are stored.
 */
export interface BookRepository {
  save(book: Book): void;
  findByIsbn(isbn: string): Book | undefined;
}

/** Default repository used here: books held in memory. */
export class InMemoryBookRepository implements BookRepository {
  #books: Book[] = [];

  public save(book: Book): void {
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

  public get size(): number {
    return this.#books.length;
  }
}
