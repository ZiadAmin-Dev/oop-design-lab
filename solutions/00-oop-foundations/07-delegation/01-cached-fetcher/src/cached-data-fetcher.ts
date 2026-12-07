import type { DataSource } from "./data-source";

/**
 * A delegating fetcher with a cache.
 *
 * It HAS-A source (composition) and implements the same DataSource
 * contract. Delegation adds value:
 *
 * - a cache hit returns immediately — the source is never asked;
 * - a miss delegates once, stores the result, and returns it;
 * - failures are NOT cached: a throwing source propagates its error
 *   and the next call delegates again.
 *
 * Because it implements DataSource itself, fetchers can wrap fetchers.
 */
export class CachedDataFetcher implements DataSource {
  #source: DataSource;
  #cache = new Map<string, string>();

  constructor(source: DataSource) {
    if (source == null) {
      throw new Error("A data source is required.");
    }
    this.#source = source;
  }

  public fetch(key: string): string {
    const cleanKey = key.trim();

    if (cleanKey.length === 0) {
      throw new Error("Key must not be blank.");
    }

    const cached = this.#cache.get(cleanKey);
    if (cached !== undefined) {
      return cached;
    }

    const value = this.#source.fetch(cleanKey);
    this.#cache.set(cleanKey, value);
    return value;
  }

  public invalidate(key: string): boolean {
    const cleanKey = key.trim();

    if (cleanKey.length === 0) {
      throw new Error("Key must not be blank.");
    }

    return this.#cache.delete(cleanKey);
  }

  public get cacheSize(): number {
    return this.#cache.size;
  }
}
