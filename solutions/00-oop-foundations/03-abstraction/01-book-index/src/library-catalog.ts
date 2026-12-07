import type { BookIndex } from "./book-index";

/**
 * The library catalog: talks only to the BookIndex abstraction.
 *
 * Add/search are delegated to the injected index; the catalog adds
 * only its own added-book count. Swapping the index implementation
 * (linear today, inverted index tomorrow) cannot change this class.
 */
export class LibraryCatalog {
  #index: BookIndex;
  #addedCount = 0;

  constructor(index: BookIndex) {
    if (index == null) {
      throw new Error("A book index is required.");
    }
    this.#index = index;
  }

  public addBook(title: string): void {
    this.#index.addBook(title); // if this throws, the count stays put
    this.#addedCount += 1;
  }

  public search(query: string): readonly string[] {
    return this.#index.search(query);
  }

  public get size(): number {
    return this.#addedCount;
  }
}
