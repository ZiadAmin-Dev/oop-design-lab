import { describe, expect, it } from "vitest";
import { StockItem } from "../src/stock-item";
import { Warehouse } from "../src/warehouse";
import { MessageLogAlerter } from "../src/stock-alerter";
import { StockService } from "../src/stock-service";

describe("StockItem quantity responsibility", () => {
  it("starts with its validated on-hand quantity", () => {
    const item = new StockItem("SKU-1", "Widget", 10);
    expect(item.sku).toBe("SKU-1");
    expect(item.quantityOnHand).toBe(10);
  });

  it("sells and restocks under whole-number guards", () => {
    const item = new StockItem("SKU-1", "Widget", 10);

    expect(item.sell(3)).toBe(7);
    expect(item.addStock(5)).toBe(12);
    expect(() => item.sell(0)).toThrowError(RangeError);
    expect(() => item.addStock(1.5)).toThrowError(RangeError);
  });

  it("refuses to oversell and leaves quantity unchanged", () => {
    const item = new StockItem("SKU-1", "Widget", 2);

    expect(() => item.sell(3)).toThrowError(/only 2 on hand/);
    expect(item.quantityOnHand).toBe(2);
  });

  it("rejects blank sku/name and invalid initial quantities", () => {
    expect(() => new StockItem(" ", "Widget", 1)).toThrowError(/must not be blank/);
    expect(() => new StockItem("SKU-1", "", 1)).toThrowError(/must not be blank/);
    expect(() => new StockItem("SKU-1", "Widget", -1)).toThrowError(RangeError);
    expect(() => new StockItem("SKU-1", "Widget", 1.5)).toThrowError(RangeError);
  });
});

describe("Warehouse collection responsibility", () => {
  it("registers items, finds by SKU, and totals units", () => {
    const warehouse = new Warehouse();
    warehouse.registerItem("SKU-1", "Widget", 10);
    warehouse.registerItem("SKU-2", "Gadget", 2);

    expect(warehouse.size).toBe(2);
    expect(warehouse.findBySku("sku-1")?.name).toBe("Widget");
    expect(warehouse.findBySku("missing")).toBeUndefined();
    expect(warehouse.totalUnits()).toBe(12);
  });

  it("rejects duplicate SKUs ignoring case", () => {
    const warehouse = new Warehouse();
    warehouse.registerItem("SKU-1", "Widget", 1);

    expect(() => warehouse.registerItem("sku-1", "Other", 1)).toThrowError(
      /already registered/,
    );
    expect(warehouse.size).toBe(1);
  });

  it("answers low-stock queries and validates the threshold", () => {
    const warehouse = new Warehouse();
    warehouse.registerItem("SKU-1", "Widget", 10);
    warehouse.registerItem("SKU-2", "Gadget", 2);

    expect(warehouse.lowStockItems(5).map((i) => i.sku)).toEqual(["SKU-2"]);
    expect(() => warehouse.lowStockItems(-1)).toThrowError(RangeError);
  });

  it("returns a fresh items array: mutating it cannot corrupt the warehouse", () => {
    const warehouse = new Warehouse();
    warehouse.registerItem("SKU-1", "Widget", 10);

    const snapshot = warehouse.items as StockItem[];
    snapshot.push(new StockItem("FAKE", "Fake", 99));

    expect(warehouse.size).toBe(1);
    expect(warehouse.totalUnits()).toBe(10);
  });
});

describe("StockService coordination", () => {
  function setup(threshold = 5) {
    const warehouse = new Warehouse();
    const alerter = new MessageLogAlerter();
    const service = new StockService(warehouse, alerter, threshold);
    return { warehouse, alerter, service };
  }

  it("alerts exactly once for a low item and not for a stocked one", () => {
    const { warehouse, alerter, service } = setup();
    warehouse.registerItem("LOW-1", "Scarce", 2);
    warehouse.registerItem("OK-1", "Plenty", 50);

    expect(service.checkLowStock("LOW-1")).toBe(true);
    expect(service.checkLowStock("OK-1")).toBe(false);
    expect(alerter.messages).toEqual(["Low stock: LOW-1 (2 left)"]);
  });

  it("restocks through the service and reports the new quantity", () => {
    const { warehouse, service } = setup();
    warehouse.registerItem("SKU-1", "Widget", 3);

    expect(service.receiveStock("SKU-1", 7)).toBe(10);
  });

  it("throws for unknown SKUs without alerting", () => {
    const { alerter, service } = setup();

    expect(() => service.checkLowStock("NOPE")).toThrowError(/No item/);
    expect(alerter.messages).toEqual([]);
  });

  it("rejects missing collaborators and bad thresholds at construction", () => {
    expect(
      () =>
        new StockService(
          null as unknown as Warehouse,
          new MessageLogAlerter(),
          5,
        ),
    ).toThrowError(/warehouse is required/);
    expect(
      () =>
        new StockService(new Warehouse(), new MessageLogAlerter(), -1),
    ).toThrowError(RangeError);
  });
});

describe("MessageLogAlerter", () => {
  it("records alerts and hands out copies", () => {
    const alerter = new MessageLogAlerter();
    alerter.alert("one");

    (alerter.messages as string[]).push("forged");

    expect(alerter.messages).toEqual(["one"]);
  });
});
