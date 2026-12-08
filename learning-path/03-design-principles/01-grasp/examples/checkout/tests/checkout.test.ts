import { describe, expect, it } from "vitest";
import { Product } from "../src/product";
import { Order } from "../src/order";
import {
  CardPaymentProvider,
  CashPaymentProvider,
  type PaymentProvider,
} from "../src/payment-provider";
import { SequentialOrderIdGenerator } from "../src/order-id-generator";
import { InMemoryOrderRepository } from "../src/order-repository";
import { PlainTextReceiptFormatter } from "../src/receipt-formatter";
import { PlaceOrderService } from "../src/place-order-service";

const notebook = () => new Product("NB-1", "Notebook", 10);
const pen = () => new Product("PN-1", "Pen", 2.5);

function filledOrder(orderId = "ORD-0001"): Order {
  const order = new Order(orderId, "Nadia");
  order.addLine(notebook(), 2);
  order.addLine(pen(), 4);
  return order; // subtotal 30
}

function defaultService() {
  const repository = new InMemoryOrderRepository();
  const service = new PlaceOrderService(
    new CardPaymentProvider(),
    new SequentialOrderIdGenerator(),
    repository,
    new PlainTextReceiptFormatter(),
  );
  return { service, repository };
}

describe("Product facts", () => {
  it("holds validated sku, name, and price", () => {
    const product = notebook();
    expect(product.sku).toBe("NB-1");
    expect(product.price).toBe(10);
  });

  it("rejects blank fields and invalid prices", () => {
    expect(() => new Product(" ", "Notebook", 10)).toThrowError(/must not be blank/);
    expect(() => new Product("NB-1", "", 10)).toThrowError(/must not be blank/);
    expect(() => new Product("NB-1", "Notebook", -1)).toThrowError(RangeError);
  });
});

describe("Order as Creator + Information Expert", () => {
  it("creates its own lines and computes subtotal (merging is by instance)", () => {
    const order = filledOrder();
    order.addLine(notebook(), 1); // different instance, same data: separate line by identity

    expect(order.subtotal).toBe(40);
    expect(order.lines).toHaveLength(3);
  });

  it("merges the same product instance and snapshots lines as copies", () => {
    const order = new Order("ORD-1", "Nadia");
    const book = notebook();
    order.addLine(book, 1);
    order.addLine(book, 2);

    expect(order.lines).toEqual([
      { sku: "NB-1", name: "Notebook", quantity: 3 },
    ]);

    (order.lines as unknown as { quantity: number }[])[0]!.quantity = 99;
    expect(order.subtotal).toBe(30);
  });

  it("refuses changes after placement and double placement", () => {
    const order = filledOrder();
    order.place();

    expect(order.isPlaced).toBe(true);
    expect(() => order.addLine(notebook(), 1)).toThrowError(/cannot be changed/);
    expect(() => order.place()).toThrowError(/already been placed/);
    expect(() => order.assertCanBePlaced()).toThrowError(/already been placed/);
  });

  it("refuses placing an empty order", () => {
    const order = new Order("ORD-1", "Nadia");
    expect(() => order.place()).toThrowError(/empty order/);
    expect(() => order.assertCanBePlaced()).toThrowError(/empty order/);
  });

  it("validates construction and line inputs", () => {
    expect(() => new Order(" ", "Nadia")).toThrowError(/must not be blank/);
    const order = new Order("ORD-1", "Nadia");
    expect(() => order.addLine(null as unknown as Product, 1)).toThrowError(
      /product is required/,
    );
    expect(() => order.addLine(notebook(), 0)).toThrowError(RangeError);
  });
});

describe("payment providers (Protected Variations)", () => {
  it("card and cash format differently behind one contract", () => {
    expect(new CardPaymentProvider().charge(30, "Nadia")).toBe(
      "CARD charged 30 to Nadia",
    );
    expect(new CashPaymentProvider().charge(30, "Nadia")).toBe(
      "CASH received 30 from Nadia",
    );
  });

  it("both refuse non-positive amounts and blank customers", () => {
    const providers: PaymentProvider[] = [
      new CardPaymentProvider(),
      new CashPaymentProvider(),
    ];
    for (const provider of providers) {
      expect(() => provider.charge(0, "Nadia")).toThrowError(RangeError);
      expect(() => provider.charge(10, " ")).toThrowError(/must not be blank/);
    }
  });
});

describe("SequentialOrderIdGenerator (Pure Fabrication)", () => {
  it("issues zero-padded sequential ids", () => {
    const generator = new SequentialOrderIdGenerator();
    expect(generator.nextId()).toBe("ORD-0001");
    expect(generator.nextId()).toBe("ORD-0002");
  });
});

describe("PlaceOrderService as Controller", () => {
  it("begins checkouts with generated ids", () => {
    const { service } = defaultService();

    const first = service.beginCheckout("Nadia");
    const second = service.beginCheckout("Omar");

    expect(first.orderId).toBe("ORD-0001");
    expect(second.orderId).toBe("ORD-0002");
  });

  it("places end-to-end: charge, place, save, format — receipt returned", () => {
    const { service, repository } = defaultService();
    const filled = filledOrder();

    const receipt = service.placeOrder(filled);

    expect(receipt).toContain("2 x Notebook");
    expect(receipt).toContain("Total: 30");
    expect(receipt).toContain("CARD charged 30 to Nadia");
    expect(filled.isPlaced).toBe(true);
    expect(repository.findById(filled.orderId)).toBe(filled);
  });

  it("delegates in order charge -> (place) -> save -> format, provable with fakes", () => {
    const calls: string[] = [];
    const payment: PaymentProvider = {
      charge: (amount, customer) => {
        calls.push(`charge:${amount}:${customer}`);
        return "PAID";
      },
    };
    const saved: string[] = [];
    const service = new PlaceOrderService(
      payment,
      new SequentialOrderIdGenerator(),
      {
        save: (order) => saved.push(order.orderId),
        findById: () => undefined,
      },
      {
        format: (order, paymentReceipt) => {
          calls.push(`format:${paymentReceipt}`);
          return "RECEIPT";
        },
      },
    );
    const order = filledOrder("ORD-0042");

    expect(service.placeOrder(order)).toBe("RECEIPT");
    expect(calls).toEqual(["charge:30:Nadia", "format:PAID"]);
    expect(saved).toEqual(["ORD-0042"]);
    expect(order.isPlaced).toBe(true);
  });

  it("refuses empty orders before charging anyone", () => {
    const calls: string[] = [];
    const service = new PlaceOrderService(
      {
        charge: () => {
          calls.push("charge");
          return "PAID";
        },
      },
      new SequentialOrderIdGenerator(),
      new InMemoryOrderRepository(),
      new PlainTextReceiptFormatter(),
    );
    const empty = service.beginCheckout("Nadia");

    expect(() => service.placeOrder(empty)).toThrowError(/empty order/);
    expect(calls).toEqual([]);
  });

  it("leaves the order open and unsaved when payment fails", () => {
    const repository = new InMemoryOrderRepository();
    const service = new PlaceOrderService(
      { charge: () => { throw new Error("card declined"); } },
      new SequentialOrderIdGenerator(),
      repository,
      new PlainTextReceiptFormatter(),
    );
    const order = filledOrder("ORD-0007");

    expect(() => service.placeOrder(order)).toThrowError(/card declined/);
    expect(order.isPlaced).toBe(false);
    expect(repository.size).toBe(0);
  });

  it("rejects missing collaborators at construction", () => {
    expect(
      () =>
        new PlaceOrderService(
          null as unknown as PaymentProvider,
          new SequentialOrderIdGenerator(),
          new InMemoryOrderRepository(),
          new PlainTextReceiptFormatter(),
        ),
    ).toThrowError(/payment provider is required/);
  });
});

describe("InMemoryOrderRepository", () => {
  it("saves, finds, and rejects duplicate ids", () => {
    const repository = new InMemoryOrderRepository();
    const order = filledOrder("ORD-1");
    repository.save(order);

    expect(repository.findById("ORD-1")).toBe(order);
    expect(() => repository.save(order)).toThrowError(/already saved/);
  });
});
