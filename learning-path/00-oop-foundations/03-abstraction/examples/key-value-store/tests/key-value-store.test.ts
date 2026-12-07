import { describe, expect, it } from "vitest";
import {
  ArrayKeyValueStore,
  MapKeyValueStore,
  type KeyValueStore,
} from "../src/key-value-store";
import { Settings } from "../src/settings";

/**
 * The same contract tests run against every implementation.
 * If an implementation broke the promise, these tests would catch
 * it here — instead of Settings or its users discovering it later.
 */
function describeStoreContract(
  label: string,
  makeStore: () => KeyValueStore,
): void {
  describe(label, () => {
    it("stores and returns a value by key", () => {
      const store = makeStore();
      store.set("theme", "ocean");
      expect(store.get("theme")).toBe("ocean");
      expect(store.has("theme")).toBe(true);
    });

    it("overwrites an existing key instead of duplicating it", () => {
      const store = makeStore();
      store.set("theme", "ocean");
      store.set("theme", "forest");
      expect(store.get("theme")).toBe("forest");
    });

    it("reports missing keys as undefined / false, without throwing", () => {
      const store = makeStore();
      expect(store.get("missing")).toBeUndefined();
      expect(store.has("missing")).toBe(false);
      expect(store.delete("missing")).toBe(false);
    });

    it("deletes an existing key exactly once", () => {
      const store = makeStore();
      store.set("theme", "ocean");

      expect(store.delete("theme")).toBe(true);
      expect(store.get("theme")).toBeUndefined();
      expect(store.delete("theme")).toBe(false);
    });

    it("rejects blank keys in every operation", () => {
      const store = makeStore();
      expect(() => store.set("  ", "v")).toThrowError(/must not be blank/);
      expect(() => store.get("")).toThrowError(/must not be blank/);
      expect(() => store.delete(" ")).toThrowError(/must not be blank/);
      expect(() => store.has("")).toThrowError(/must not be blank/);
    });

    it("rejects non-string values at run time (JavaScript callers)", () => {
      const store = makeStore();
      expect(() =>
        store.set("count", 42 as unknown as string),
      ).toThrowError(TypeError);
      expect(store.has("count")).toBe(false);
    });

    it("allows an empty string value (only blank keys are rejected)", () => {
      const store = makeStore();
      store.set("note", "");
      expect(store.get("note")).toBe("");
      expect(store.has("note")).toBe(true);
    });

    it("trims keys consistently across operations", () => {
      const store = makeStore();
      store.set("  theme  ", "ocean");
      expect(store.get("theme")).toBe("ocean");
      expect(store.has(" theme ")).toBe(true);
    });
  });
}

describeStoreContract("MapKeyValueStore contract", () => new MapKeyValueStore());
describeStoreContract("ArrayKeyValueStore contract", () => new ArrayKeyValueStore());

describe("Settings programmed to the abstraction", () => {
  it("saves, loads, and clears a theme on a Map-backed store", () => {
    const settings = new Settings(new MapKeyValueStore());

    expect(settings.theme()).toBeUndefined();
    settings.saveTheme("ocean");
    expect(settings.theme()).toBe("ocean");
    expect(settings.clearTheme()).toBe(true);
    expect(settings.theme()).toBeUndefined();
  });

  it("behaves identically on an Array-backed store", () => {
    const settings = new Settings(new ArrayKeyValueStore());

    settings.saveTheme("forest");

    expect(settings.theme()).toBe("forest");
  });

  it("works with any object satisfying the contract (test fake)", () => {
    const fake: KeyValueStore = {
      set: () => undefined,
      get: () => "ocean",
      delete: () => true,
      has: () => true,
    };

    expect(new Settings(fake).theme()).toBe("ocean");
  });

  it("rejects a null store and blank themes", () => {
    expect(
      () => new Settings(null as unknown as KeyValueStore),
    ).toThrowError(/store is required/);

    const settings = new Settings(new MapKeyValueStore());
    expect(() => settings.saveTheme("   ")).toThrowError(/must not be blank/);
    expect(settings.theme()).toBeUndefined();
  });
});
