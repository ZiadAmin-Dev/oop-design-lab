/**
 * The abstraction: "remember string values by name, and give them back."
 *
 * Callers depend on this contract only. HOW values are stored — a hash
 * map here, a plain array there — is implementation detail behind it.
 */
export interface KeyValueStore {
  set(key: string, value: string): void;
  get(key: string): string | undefined;
  delete(key: string): boolean;
  has(key: string): boolean;
}

function requireKey(key: string): string {
  const clean = key.trim();

  if (clean.length === 0) {
    throw new Error("Key must not be blank.");
  }

  return clean;
}

function requireValue(value: string): void {
  if (typeof value !== "string") {
    throw new TypeError("Value must be a string.");
  }
}

/**
 * Implementation 1: entries in a Map.
 * Fast lookup, insertion order — all hidden behind the contract.
 */
export class MapKeyValueStore implements KeyValueStore {
  #entries = new Map<string, string>();

  public set(key: string, value: string): void {
    requireValue(value);
    this.#entries.set(requireKey(key), value);
  }

  public get(key: string): string | undefined {
    return this.#entries.get(requireKey(key));
  }

  public delete(key: string): boolean {
    return this.#entries.delete(requireKey(key));
  }

  public has(key: string): boolean {
    return this.#entries.has(requireKey(key));
  }
}

interface ArrayEntry {
  key: string;
  value: string;
}

/**
 * Implementation 2: entries in a plain array, searched linearly.
 * Slower at scale, identical observable behavior — callers cannot
 * tell, and do not care, which implementation they hold.
 */
export class ArrayKeyValueStore implements KeyValueStore {
  #entries: ArrayEntry[] = [];

  public set(key: string, value: string): void {
    requireValue(value);
    const cleanKey = requireKey(key);
    const existing = this.#entries.find((entry) => entry.key === cleanKey);

    if (existing !== undefined) {
      existing.value = value;
      return;
    }

    this.#entries.push({ key: cleanKey, value });
  }

  public get(key: string): string | undefined {
    const cleanKey = requireKey(key);
    return this.#entries.find((entry) => entry.key === cleanKey)?.value;
  }

  public delete(key: string): boolean {
    const cleanKey = requireKey(key);
    const index = this.#entries.findIndex((entry) => entry.key === cleanKey);

    if (index === -1) {
      return false;
    }

    this.#entries.splice(index, 1);
    return true;
  }

  public has(key: string): boolean {
    const cleanKey = requireKey(key);
    return this.#entries.some((entry) => entry.key === cleanKey);
  }
}
