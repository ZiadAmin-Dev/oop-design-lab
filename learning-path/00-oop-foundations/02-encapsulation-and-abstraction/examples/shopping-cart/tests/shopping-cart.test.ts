import { describe, expect, it } from "vitest";
import { ShoppingCart } from "../src/shopping-cart";

describe("ShoppingCart construction", () => {
  it("starts empty with a zero total", () => {
    const cart = new ShoppingCart();

    expect(cart.lines).toEqual([]);
    expect(cart.total).toBe(0);
    expect(cart.totalItems).toBe(0);
    expect(cart.summary()).toBe("Cart is empty.");
  });
});

describe("ShoppingCart addItem", () => {
  it("adds a line and computes total and item count from it", () => {
    const cart = new ShoppingCart();

    cart.addItem("Notebook", 10, 2);
    cart.addItem("Pen", 2.5, 4);

    expect(cart.lines).toEqual([
      { name: "Notebook", unitPrice: 10, quantity: 2 },
      { name: "Pen", unitPrice: 2.5, quantity: 4 },
    ]);
    expect(cart.total).toBe(30);
    expect(cart.totalItems).toBe(6);
  });

  it("merges a repeated item at the same price into one line", () => {
    const cart = new ShoppingCart();

    cart.addItem("Pen", 2.5, 1);
    cart.addItem("Pen", 2.5, 2);

    expect(cart.lines).toEqual([{ name: "Pen", unitPrice: 2.5, quantity: 3 }]);
    expect(cart.total).toBe(7.5);
  });

  it("rejects the same item at a different price and leaves the cart unchanged", () => {
    const cart = new ShoppingCart();
    cart.addItem("Pen", 2.5, 1);

    expect(() => cart.addItem("Pen", 3, 1)).toThrowError(/different price/);
    expect(cart.lines).toEqual([{ name: "Pen", unitPrice: 2.5, quantity: 1 }]);
  });

  it.each(["", "   "])("rejects a blank item name %j", (name) => {
    const cart = new ShoppingCart();

    expect(() => cart.addItem(name, 1, 1)).toThrowError(/must not be blank/);
    expect(cart.totalItems).toBe(0);
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid unit price %s and leaves the cart unchanged",
    (unitPrice) => {
      const cart = new ShoppingCart();

      expect(() => cart.addItem("Pen", unitPrice, 1)).toThrowError(RangeError);
      expect(cart.lines).toEqual([]);
    },
  );

  it.each([0, -2, 1.5, Number.NaN])(
    "rejects invalid quantity %s and leaves the cart unchanged",
    (quantity) => {
      const cart = new ShoppingCart();

      expect(() => cart.addItem("Pen", 1, quantity)).toThrowError(RangeError);
      expect(cart.lines).toEqual([]);
    },
  );
});

describe("ShoppingCart removeItem", () => {
  it("removes an existing line and updates total and item count", () => {
    const cart = new ShoppingCart();
    cart.addItem("Notebook", 10, 2);
    cart.addItem("Pen", 2.5, 4);

    cart.removeItem("Pen");

    expect(cart.lines).toEqual([
      { name: "Notebook", unitPrice: 10, quantity: 2 },
    ]);
    expect(cart.total).toBe(20);
    expect(cart.totalItems).toBe(2);
  });

  it("rejects removing a missing item and leaves the cart unchanged", () => {
    const cart = new ShoppingCart();
    cart.addItem("Notebook", 10, 1);

    expect(() => cart.removeItem("Pen")).toThrowError(/not in the cart/);
    expect(cart.totalItems).toBe(1);
  });

  it("rejects removing from an empty cart", () => {
    const cart = new ShoppingCart();

    expect(() => cart.removeItem("Pen")).toThrowError(/not in the cart/);
  });

  it("rejects a blank item name", () => {
    const cart = new ShoppingCart();

    expect(() => cart.removeItem("   ")).toThrowError(/must not be blank/);
  });
});

describe("ShoppingCart encapsulation", () => {
  it("protects internal state: mutating a returned line copy does not change the cart", () => {
    const cart = new ShoppingCart();
    cart.addItem("Notebook", 10, 2);

    const snapshot = cart.lines;
    const mutableSnapshot = snapshot as unknown as {
      name: string;
      unitPrice: number;
      quantity: number;
    }[];
    mutableSnapshot[0]!.quantity = 999;
    mutableSnapshot.push({ name: "Fake", unitPrice: 1000, quantity: 1 });

    expect(cart.lines).toEqual([
      { name: "Notebook", unitPrice: 10, quantity: 2 },
    ]);
    expect(cart.total).toBe(20);
  });

  it("returns fresh copies each time, never the internal lines", () => {
    const cart = new ShoppingCart();
    cart.addItem("Pen", 2.5, 1);

    expect(cart.lines).not.toBe(cart.lines);
    expect(cart.lines[0]).not.toBe(cart.lines[0]);
  });

  it("has no total setter: assigning to total from outside throws at run time", () => {
    const cart = new ShoppingCart();
    cart.addItem("Pen", 2.5, 2);

    const writable = cart as { total: number };
    expect(() => {
      writable.total = 0;
    }).toThrowError(TypeError);
    expect(cart.total).toBe(5);
  });

  it("keeps carts independent: adding to one cart does not change another", () => {
    const first = new ShoppingCart();
    const second = new ShoppingCart();

    first.addItem("Pen", 2.5, 3);

    expect(first.totalItems).toBe(3);
    expect(second.totalItems).toBe(0);
  });
});

describe("ShoppingCart summary", () => {
  it("builds a readable summary from state without exposing it", () => {
    const cart = new ShoppingCart();
    cart.addItem("Notebook", 10, 2);
    cart.addItem("Pen", 2.5, 4);

    expect(cart.summary()).toBe("2 x Notebook @ 10\n4 x Pen @ 2.5\nTotal: 30");
  });
});

describe("ShoppingCart static createdCount", () => {
  it("increases the shared count for each successful creation", () => {
    const before = ShoppingCart.createdCount;

    new ShoppingCart();
    new ShoppingCart();

    expect(ShoppingCart.createdCount).toBe(before + 2);
  });
});
