/** Step contract: fetch a string value by key. */
export interface DataSource {
  fetch(key: string): string;
}

/**
 * Default source backed by an in-memory map supplied at construction.
 * The map is copied: later mutation of the caller's map cannot
 * change this source (Lesson 02 protection).
 */
export class MapDataSource implements DataSource {
  #entries: Map<string, string>;

  constructor(entries: ReadonlyMap<string, string>) {
    if (entries == null) {
      throw new Error("Entries are required.");
    }
    this.#entries = new Map(entries);
  }

  public fetch(key: string): string {
    const cleanKey = key.trim();

    if (cleanKey.length === 0) {
      throw new Error("Key must not be blank.");
    }

    const value = this.#entries.get(cleanKey);

    if (value === undefined) {
      throw new Error(`No data for key "${cleanKey}".`);
    }

    return value;
  }
}
