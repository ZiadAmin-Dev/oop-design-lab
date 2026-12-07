import { describe, expect, it } from "vitest";
import { LinearBookIndex, type BookIndex } from "../src/book-index";
import { LibraryCatalog } from "../src/library-catalog";

function filledIndex(): LinearBookIndex {
  const index = new LinearBookIndex();
  index.addBook("The Great Gatsby");
  index.addBook("Great Expectations");
  index.addBook("Clean Code");
  return index;
}

describe("LinearBookIndex", () => {
  it("searches case-insensitively by substring, in insertion order", () => {
    const index = filledIndex();

    expect(index.search("great")).toEqual([
      "The Great Gatsby",
      "Great Expectations",
    ]);
    expect(index.search("CLEAN")).toEqual(["Clean Code"]);
    expect(index.search("missing")).toEqual([]);
  });

  it("returns an empty result for a blank query", () => {
    expect(filledIndex().search("   ")).toEqual([]);
  });

  it.each(["", "   "])("rejects a blank title %j", (title) => {
    expect(() => new LinearBookIndex().addBook(title)).toThrowError(
      /must not be blank/,
    );
  });

  it("rejects a duplicate title ignoring case", () => {
    const index = filledIndex();
    expect(() => index.addBook("clean code")).toThrowError(/already indexed/);
  });

  it("returns fresh arrays: mutating a result cannot corrupt the index", () => {
    const index = filledIndex();
    const result = index.search("great") as string[];
    result.push("Injected Title");

    expect(index.search("great")).toEqual([
      "The Great Gatsby",
      "Great Expectations",
    ]);
    expect(index.search("Injected")).toEqual([]);
  });
});

describe("LibraryCatalog programmed to the abstraction", () => {
  it("adds and searches through the injected index", () => {
    const catalog = new LibraryCatalog(new LinearBookIndex());

    catalog.addBook("Dune");
    catalog.addBook("Dune Messiah");

    expect(catalog.search("dune")).toEqual(["Dune", "Dune Messiah"]);
    expect(catalog.size).toBe(2);
  });

  it("works unchanged with a completely different index implementation", () => {
    const fake: BookIndex = {
      addBook: () => undefined,
      search: (query) => [`fake-result-for-${query}`],
    };
    const catalog = new LibraryCatalog(fake);

    expect(catalog.search("anything")).toEqual(["fake-result-for-anything"]);
  });

  it("does not count a rejected add", () => {
    const catalog = new LibraryCatalog(new LinearBookIndex());
    catalog.addBook("Dune");

    expect(() => catalog.addBook("dune")).toThrowError(/already indexed/);
    expect(catalog.size).toBe(1);
  });

  it("rejects a null index at construction", () => {
    expect(
      () => new LibraryCatalog(null as unknown as BookIndex),
    ).toThrowError(/book index is required/);
  });
});
