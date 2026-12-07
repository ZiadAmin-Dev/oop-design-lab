import { describe, expect, it } from "vitest";
import { BookCopy } from "../src/book-copy";

function createCopy(barcode = "12345", title = "Clean Code"): BookCopy {
  return new BookCopy(barcode, title);
}

describe("BookCopy construction", () => {
  it("sets identity and title, and starts available", () => {
    const copy = new BookCopy("12345", "Clean Code");

    expect(copy.barcode).toBe("12345");
    expect(copy.title).toBe("Clean Code");
    expect(copy.isCheckedOut).toBe(false);
  });

  it.each(["", "1234", "123456", "12A45", "     "])(
    "rejects invalid barcode %j",
    (barcode) => {
      expect(() => new BookCopy(barcode, "Clean Code")).toThrowError(
        /exactly 5 digits/,
      );
    },
  );

  it.each(["", "   "])("rejects blank title %j", (title) => {
    expect(() => new BookCopy("12345", title)).toThrowError(
      /must not be blank/,
    );
  });
});

describe("BookCopy checkOut and returnCopy", () => {
  it("checks out an available copy and returns it available again", () => {
    const copy = createCopy();

    copy.checkOut();
    expect(copy.isCheckedOut).toBe(true);

    copy.returnCopy();
    expect(copy.isCheckedOut).toBe(false);
  });

  it("rejects a second checkOut and leaves the copy checked out", () => {
    const copy = createCopy();
    copy.checkOut();

    expect(() => copy.checkOut()).toThrowError(/already checked out/);
    expect(copy.isCheckedOut).toBe(true);
  });

  it("rejects returning an available copy and leaves it available", () => {
    const copy = createCopy();

    expect(() => copy.returnCopy()).toThrowError(/not checked out/);
    expect(copy.isCheckedOut).toBe(false);
  });

  it("has no loan-state setter: assigning isCheckedOut from outside throws at run time", () => {
    const copy = createCopy();

    // The cast silences the compiler for this one deliberate misuse;
    // at run time there is only a getter, so the assignment throws.
    const writable = copy as { isCheckedOut: boolean };
    expect(() => {
      writable.isCheckedOut = true;
    }).toThrowError(TypeError);
    expect(copy.isCheckedOut).toBe(false);
  });
});

describe("BookCopy identity", () => {
  it("keeps copies of the same title independent: checking out one does not change the other", () => {
    const first = new BookCopy("11111", "Clean Code");
    const second = new BookCopy("22222", "Clean Code");

    first.checkOut();

    expect(first.isCheckedOut).toBe(true);
    expect(second.isCheckedOut).toBe(false);
  });

  it("treats two references to the same copy as one object: checking out through an alias is visible through the original", () => {
    const copy = createCopy();
    const alias = copy; // same object, second name — not a second copy

    alias.checkOut();

    expect(copy.isCheckedOut).toBe(true);
    expect(alias).toBe(copy);
  });
});

describe("BookCopy static createdCount", () => {
  it("increases the shared count for each successful creation", () => {
    // Before/after, not an absolute total: static state is shared.
    const before = BookCopy.createdCount;

    createCopy();
    createCopy();
    createCopy();

    expect(BookCopy.createdCount).toBe(before + 3);
  });

  it("does not increase the count for a failed creation", () => {
    const before = BookCopy.createdCount;

    expect(() => new BookCopy("bad", "Clean Code")).toThrowError();

    expect(BookCopy.createdCount).toBe(before);
  });
});
