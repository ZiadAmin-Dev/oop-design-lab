import { describe, expect, it } from "vitest";
import { Book } from "../src/book";
import { BookshopCatalog, type BookStore } from "../src/book-store";
import { Order } from "../src/order";
import { Customer } from "../src/customer";
import { PlainTextReceiptFormatter, type ReceiptFormatter } from "../src/receipt-formatter";
import { ReceiptGenerator } from "../src/receipt-generator";

const cleanCode = () => new Book("978-0132350884", "Clean Code", 30);
const pragmatic = () => new Book("978-0201616224", "The Pragmatic Programmer", 40);

describe("Book (independent aggregate part)", () => {
  it("holds validated identity, title, and price", () => {
    const book = cleanCode();
    expect(book.isbn).toBe("978-0132350884");
    expect(book.title).toBe("Clean Code");
    expect(book.price).toBe(30);
  });

  it("rejects blank isbn/title and invalid prices", () => {
    expect(() => new Book(" ", "Clean Code", 30)).toThrowError(/must not be blank/);
    expect(() => new Book("978", "", 30)).toThrowError(/must not be blank/);
    expect(() => new Book("978", "Clean Code", -1)).toThrowError(RangeError);
    expect(() => new Book("978", "Clean Code", Number.NaN)).toThrowError(RangeError);
  });
});

describe("aggregation: BookshopCatalog holds books it does not own", () => {
  it("adds and finds books through the BookStore contract", () => {
    const catalog: BookStore = new BookshopCatalog();
    const book = cleanCode();
    catalog.addBook(book);

    expect(catalog.findByIsbn("978-0132350884")).toBe(book);
    expect(catalog.findByIsbn("missing")).toBeUndefined();
  });

  it("rejects duplicate ISBNs and null books", () => {
    const catalog = new BookshopCatalog();
    catalog.addBook(cleanCode());

    expect(() => catalog.addBook(cleanCode())).toThrowError(/already catalogued/);
    expect(() => catalog.addBook(null as unknown as Book)).toThrowError(
      /book is required/,
    );
  });

  it("removing a book from the catalog leaves the book itself alive and usable (aggregation proof)", () => {
    const catalog = new BookshopCatalog();
    const book = cleanCode();
    catalog.addBook(book);

    const removed = catalog.removeBook("978-0132350884");

    expect(removed).toBe(book);
    expect(removed?.title).toBe("Clean Code"); // still fully usable
    expect(catalog.size).toBe(0);

    // ...and orderable again elsewhere immediately:
    const order = new Order("ORD-1");
    order.addLine(removed!, 1);
    expect(order.subtotal).toBe(30);
  });

  it("shares book objects on purpose but copies the catalog list itself", () => {
    const catalog = new BookshopCatalog();
    const book = cleanCode();
    catalog.addBook(book);

    expect(catalog.books[0]).toBe(book); // same book: aggregation shares parts
    (catalog.books as Book[]).push(pragmatic());
    expect(catalog.size).toBe(1); // but the list mutation cannot reach in
  });
});

describe("composition: Order owns its lines", () => {
  it("creates lines internally via addLine and merges repeats", () => {
    const order = new Order("ORD-1");
    const book = cleanCode();
    order.addLine(book, 1);
    order.addLine(book, 2);

    expect(order.lines).toEqual([
      { isbn: "978-0132350884", title: "Clean Code", quantity: 3 },
    ]);
    expect(order.subtotal).toBe(90);
  });

  it("removes whole owned lines; the referenced book survives untouched", () => {
    const order = new Order("ORD-1");
    const book = cleanCode();
    order.addLine(book, 2);

    expect(order.removeLine("978-0132350884")).toBe(true);
    expect(order.removeLine("978-0132350884")).toBe(false);
    expect(order.lines).toEqual([]);
    expect(order.subtotal).toBe(0);
    expect(book.title).toBe("Clean Code"); // aggregated book outlives its line
  });

  it("hands out line snapshots only: callers cannot reach the owned lines", () => {
    const order = new Order("ORD-1");
    order.addLine(cleanCode(), 1);

    expect(order.lines).not.toBe(order.lines); // fresh copies each access
    (order.lines as unknown as { quantity: number }[])[0]!.quantity = 99;
    expect(order.subtotal).toBe(30);
  });

  it("validates line inputs", () => {
    const order = new Order("ORD-1");
    expect(() => order.addLine(null as unknown as Book, 1)).toThrowError(
      /book is required/,
    );
    expect(() => order.addLine(cleanCode(), 0)).toThrowError(RangeError);
    expect(() => order.addLine(cleanCode(), 1.5)).toThrowError(RangeError);
    expect(() => new Order(" ")).toThrowError(/must not be blank/);
  });
});

describe("association: Customer <-> Order bidirectional link", () => {
  it("placeOrder links both sides consistently", () => {
    const customer = new Customer("Nadia");
    const order = new Order("ORD-1");

    customer.placeOrder(order);

    expect(order.customer).toBe(customer);
    expect(customer.orders).toEqual([order]);
  });

  it("placing the same order twice with the same customer is idempotent", () => {
    const customer = new Customer("Nadia");
    const order = new Order("ORD-1");

    customer.placeOrder(order);
    customer.placeOrder(order);

    expect(customer.orders).toHaveLength(1);
  });

  it("refuses to steal an order that already belongs to another customer", () => {
    const nadia = new Customer("Nadia");
    const omar = new Customer("Omar");
    const order = new Order("ORD-1");
    nadia.placeOrder(order);

    expect(() => omar.placeOrder(order)).toThrowError(/already belongs/);
    expect(omar.orders).toEqual([]);
    expect(order.customer).toBe(nadia);
  });

  it("customers and their order lists stay independent", () => {
    const nadia = new Customer("Nadia");
    const omar = new Customer("Omar");
    const nadiaOrder = new Order("ORD-1");
    const omarOrder = new Order("ORD-2");

    nadia.placeOrder(nadiaOrder);
    omar.placeOrder(omarOrder);

    expect(nadia.orders).toEqual([nadiaOrder]);
    expect(omar.orders).toEqual([omarOrder]);
    expect(() => new Customer(" ")).toThrowError(/must not be blank/);
  });
});

describe("dependency: ReceiptGenerator uses a formatter per call, holds none", () => {
  it("formats through whichever formatter is passed in", () => {
    const order = new Order("ORD-1");
    order.addLine(cleanCode(), 2);
    order.addLine(pragmatic(), 1);
    const generator = new ReceiptGenerator();

    const text = generator.generate(order, new PlainTextReceiptFormatter());

    expect(text).toContain("2 x Clean Code");
    expect(text).toContain("Total: 100");
  });

  it("accepts a different formatter on the next call with no state carried over", () => {
    const order = new Order("ORD-1");
    order.addLine(cleanCode(), 1);
    const generator = new ReceiptGenerator();
    const fake: ReceiptFormatter = { format: () => "FAKE-RECEIPT" };

    expect(generator.generate(order, new PlainTextReceiptFormatter())).toContain("Clean Code");
    expect(generator.generate(order, fake)).toBe("FAKE-RECEIPT");
    expect(generator.generate(order, new PlainTextReceiptFormatter())).toContain("Clean Code");
  });

  it("rejects null order/formatter at call time", () => {
    const generator = new ReceiptGenerator();
    const order = new Order("ORD-1");

    expect(() =>
      generator.generate(null as unknown as Order, new PlainTextReceiptFormatter()),
    ).toThrowError(/order is required/);
    expect(() =>
      generator.generate(order, null as unknown as ReceiptFormatter),
    ).toThrowError(/formatter is required/);
  });
});
