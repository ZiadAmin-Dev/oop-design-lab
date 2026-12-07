import { describe, expect, it } from "vitest";
import { Customer } from "../src/customer";
import { ParcelOrder } from "../src/parcel-order";
import { VanCourier, type DeliveryCourier } from "../src/delivery-courier";
import { FulfilmentService } from "../src/fulfilment-service";

const nadia = () => new Customer("Nadia", "Cairo");

describe("Customer", () => {
  it("owns its name and shipping city", () => {
    const customer = nadia();
    expect(customer.name).toBe("Nadia");
    expect(customer.shippingCity()).toBe("Cairo");
  });

  it("rejects blank names and cities", () => {
    expect(() => new Customer(" ", "Cairo")).toThrowError(/must not be blank/);
    expect(() => new Customer("Nadia", "")).toThrowError(/must not be blank/);
  });
});

describe("ParcelOrder (Demeter-friendly boundary)", () => {
  it("answers its shipping city by asking its customer — one hop for callers", () => {
    const order = new ParcelOrder("ORD-1", nadia());
    expect(order.shippingCity()).toBe("Cairo");
    expect(order.status).toBe("pending");
  });

  it("moves pending -> fulfilled exactly once", () => {
    const order = new ParcelOrder("ORD-1", nadia());
    order.markFulfilled();
    expect(order.status).toBe("fulfilled");
    expect(() => order.markFulfilled()).toThrowError(/already fulfilled/);
  });

  it("rejects blank references and null customers", () => {
    expect(() => new ParcelOrder(" ", nadia())).toThrowError(/must not be blank/);
    expect(
      () => new ParcelOrder("ORD-1", null as unknown as Customer),
    ).toThrowError(/customer is required/);
  });
});

describe("VanCourier", () => {
  it("formats a delivery receipt and validates its inputs", () => {
    const courier = new VanCourier();
    expect(courier.deliver("Cairo", "ORD-1")).toBe("Delivered ORD-1 to Cairo by van");
    expect(() => courier.deliver(" ", "ORD-1")).toThrowError(/must not be blank/);
    expect(() => courier.deliver("Cairo", "")).toThrowError(/must not be blank/);
  });
});

describe("FulfilmentService collaboration", () => {
  it("registers orders and rejects duplicate references", () => {
    const service = new FulfilmentService();
    const order = service.registerOrder("ORD-1", nadia());

    expect(service.findByReference("ord-1")).toBe(order);
    expect(() => service.registerOrder("ord-1", nadia())).toThrowError(
      /already registered/,
    );
  });

  it("delivers by asking the order for its city and handing it to the courier", () => {
    const service = new FulfilmentService();
    service.registerOrder("ORD-1", nadia());
    const seen: string[] = [];
    const fake: DeliveryCourier = {
      deliver: (city, reference) => {
        seen.push(`${reference}@${city}`);
        return "receipt";
      },
    };

    expect(service.deliverOrder("ORD-1", fake)).toBe("receipt");
    expect(seen).toEqual(["ORD-1@Cairo"]);
    expect(service.findByReference("ORD-1")?.status).toBe("fulfilled");
  });

  it("never asks the courier for unknown or already-fulfilled orders", () => {
    const service = new FulfilmentService();
    service.registerOrder("ORD-1", nadia());
    const calls: string[] = [];
    const fake: DeliveryCourier = {
      deliver: () => {
        calls.push("called");
        return "x";
      },
    };

    expect(() => service.deliverOrder("NOPE", fake)).toThrowError(/No order/);
    expect(calls).toEqual([]);

    service.deliverOrder("ORD-1", fake);
    expect(() => service.deliverOrder("ORD-1", fake)).toThrowError(
      /already fulfilled/,
    );
    expect(calls).toHaveLength(1); // not asked a second time
  });

  it("leaves the order pending when the courier throws (fail-fast)", () => {
    const service = new FulfilmentService();
    service.registerOrder("ORD-1", nadia());
    const failing: DeliveryCourier = {
      deliver: () => {
        throw new Error("van broke down");
      },
    };

    expect(() => service.deliverOrder("ORD-1", failing)).toThrowError(
      /van broke down/,
    );
    expect(service.findByReference("ORD-1")?.status).toBe("pending");
  });

  it("rejects a null courier before delegating", () => {
    const service = new FulfilmentService();
    service.registerOrder("ORD-1", nadia());

    expect(() =>
      service.deliverOrder("ORD-1", null as unknown as DeliveryCourier),
    ).toThrowError(/courier is required/);
    expect(service.findByReference("ORD-1")?.status).toBe("pending");
  });
});
