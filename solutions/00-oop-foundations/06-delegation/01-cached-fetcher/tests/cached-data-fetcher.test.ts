import { describe, expect, it } from "vitest";
import { MapDataSource, type DataSource } from "../src/data-source";
import { CachedDataFetcher } from "../src/cached-data-fetcher";

/** Recording source: counts delegations and can be told to fail. */
class RecordingSource implements DataSource {
  calls: string[] = [];
  failing = false;

  fetch(key: string): string {
    this.calls.push(key);
    if (this.failing) {
      throw new Error(`source failure for "${key}"`);
    }
    return `value-for-${key}`;
  }
}

describe("MapDataSource", () => {
  it("returns stored values and rejects missing keys", () => {
    const source = new MapDataSource(new Map([["name", "nadia"]]));

    expect(source.fetch("name")).toBe("nadia");
    expect(() => source.fetch("missing")).toThrowError(/No data/);
    expect(() => source.fetch("  ")).toThrowError(/must not be blank/);
  });

  it("copies the caller's map so later external mutation cannot change it", () => {
    const entries = new Map([["name", "nadia"]]);
    const source = new MapDataSource(entries);
    entries.set("name", "changed");

    expect(source.fetch("name")).toBe("nadia");
  });
});

describe("CachedDataFetcher delegation", () => {
  it("delegates on a miss, then answers from cache without delegating", () => {
    const source = new RecordingSource();
    const fetcher = new CachedDataFetcher(source);

    expect(fetcher.fetch("a")).toBe("value-for-a");
    expect(fetcher.fetch("a")).toBe("value-for-a");
    expect(fetcher.fetch("a")).toBe("value-for-a");

    expect(source.calls).toEqual(["a"]); // exactly one delegation
    expect(fetcher.cacheSize).toBe(1);
  });

  it("delegates once per distinct key", () => {
    const source = new RecordingSource();
    const fetcher = new CachedDataFetcher(source);

    fetcher.fetch("a");
    fetcher.fetch("b");
    fetcher.fetch("a");

    expect(source.calls).toEqual(["a", "b"]);
    expect(fetcher.cacheSize).toBe(2);
  });

  it("re-delegates after invalidation", () => {
    const source = new RecordingSource();
    const fetcher = new CachedDataFetcher(source);

    fetcher.fetch("a");
    expect(fetcher.invalidate("a")).toBe(true);
    expect(fetcher.invalidate("a")).toBe(false);
    fetcher.fetch("a");

    expect(source.calls).toEqual(["a", "a"]);
  });

  it("does not cache failures: a throwing source is asked again next time", () => {
    const source = new RecordingSource();
    source.failing = true;
    const fetcher = new CachedDataFetcher(source);

    expect(() => fetcher.fetch("x")).toThrowError(/source failure/);
    expect(fetcher.cacheSize).toBe(0);

    source.failing = false;
    expect(fetcher.fetch("x")).toBe("value-for-x");
    expect(source.calls).toEqual(["x", "x"]);
  });

  it("rejects blank keys before delegating to anyone", () => {
    const source = new RecordingSource();
    const fetcher = new CachedDataFetcher(source);

    expect(() => fetcher.fetch("   ")).toThrowError(/must not be blank/);
    expect(source.calls).toEqual([]);
  });

  it("can wrap another fetcher (it implements the same contract it delegates to)", () => {
    const source = new RecordingSource();
    const inner = new CachedDataFetcher(source);
    const outer = new CachedDataFetcher(inner);

    outer.fetch("k");
    outer.fetch("k");
    inner.fetch("k"); // already cached by both layers

    expect(source.calls).toEqual(["k"]);
  });

  it("rejects a null source at construction", () => {
    expect(
      () => new CachedDataFetcher(null as unknown as DataSource),
    ).toThrowError(/data source is required/);
  });
});
