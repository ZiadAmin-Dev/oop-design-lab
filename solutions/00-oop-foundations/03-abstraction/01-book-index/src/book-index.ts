/**
 * The abstraction: a searchable collection of book titles.
 * How searching works (linear scan today, inverted index tomorrow)
 * is implementation detail behind this contract.
 */
export interface BookIndex {
  addBook(title: string): void;
  search(query: string): readonly string[];
}

/**
 * Default implementation: a plain list scanned linearly.
 * Simple and honest about its cost — callers cannot tell, and do
 * not care, which implementation they are holding.
 */
export class LinearBookIndex implements BookIndex {
  #titles: string[] = [];

  public addBook(title: string): void {
    const cleanTitle = title.trim();

    if (cleanTitle.length === 0) {
      throw new Error("Book title must not be blank.");
    }

    const duplicate = this.#titles.some(
      (existing) => existing.toLowerCase() === cleanTitle.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`Book "${cleanTitle}" is already indexed.`);
    }

    this.#titles.push(cleanTitle);
  }

  public search(query: string): readonly string[] {
    const cleanQuery = query.trim().toLowerCase();

    if (cleanQuery.length === 0) {
      return [];
    }

    // filter() builds a fresh array: callers cannot mutate our list.
    return this.#titles.filter((title) =>
      title.toLowerCase().includes(cleanQuery),
    );
  }
}
