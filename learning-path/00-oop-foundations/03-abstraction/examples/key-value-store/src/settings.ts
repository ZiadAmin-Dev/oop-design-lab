import type { KeyValueStore } from "./key-value-store";

const THEME_KEY = "theme";

/**
 * App settings on top of any key-value store.
 *
 * Settings depends only on the KeyValueStore contract: it never
 * knows whether storage is a Map, an array, or a fake in a test.
 * Swapping the store implementation cannot change this class.
 */
export class Settings {
  #store: KeyValueStore;

  constructor(store: KeyValueStore) {
    if (store == null) {
      throw new Error("A key-value store is required.");
    }
    this.#store = store;
  }

  public saveTheme(theme: string): void {
    const cleanTheme = theme.trim();

    if (cleanTheme.length === 0) {
      throw new Error("Theme must not be blank.");
    }

    this.#store.set(THEME_KEY, cleanTheme);
  }

  public theme(): string | undefined {
    return this.#store.get(THEME_KEY);
  }

  public clearTheme(): boolean {
    return this.#store.delete(THEME_KEY);
  }
}
