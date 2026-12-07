import { describe, expect, it } from "vitest";
import {
  Appliance,
  Refrigerator,
  WashingMachine,
} from "../src/appliances";

describe("WashingMachine", () => {
  it("reports the shared base text plus its own capacity", () => {
    const machine = new WashingMachine("WM-001", 8);
    expect(machine.serialNumber).toBe("WM-001");
    expect(machine.capacityKg).toBe(8);
    expect(machine.diagnosticReport()).toBe(
      "Washing machine WM-001: capacity 8kg",
    );
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid capacity %s",
    (capacityKg) => {
      expect(() => new WashingMachine("WM-001", capacityKg)).toThrowError(
        RangeError,
      );
    },
  );
});

describe("Refrigerator", () => {
  it("reports the shared base text plus its own temperature", () => {
    const fridge = new Refrigerator("RF-002", 3);
    expect(fridge.temperatureC).toBe(3);
    expect(fridge.diagnosticReport()).toBe("Refrigerator RF-002: set to 3C");
  });

  it.each([-31, 11, Number.NaN])("rejects temperature %s", (temperatureC) => {
    expect(() => new Refrigerator("RF-002", temperatureC)).toThrowError(
      RangeError,
    );
  });
});

describe("shared base invariants", () => {
  it("rejects a blank serial number in the base constructor", () => {
    expect(() => new WashingMachine("   ", 8)).toThrowError(
      /must not be blank/,
    );
    expect(() => new Refrigerator("", 3)).toThrowError(/must not be blank/);
  });

  it("treats both kinds as Appliance through the base type", () => {
    const appliances: Appliance[] = [
      new WashingMachine("WM-001", 8),
      new Refrigerator("RF-002", 3),
    ];

    expect(appliances.map((a) => a.diagnosticReport())).toEqual([
      "Washing machine WM-001: capacity 8kg",
      "Refrigerator RF-002: set to 3C",
    ]);
  });

  it("has no serial setter: assigning from outside throws at run time", () => {
    const machine = new WashingMachine("WM-001", 8);
    const writable = machine as { serialNumber: string };

    expect(() => {
      writable.serialNumber = "HACKED";
    }).toThrowError(TypeError);
    expect(machine.serialNumber).toBe("WM-001");
  });
});

describe("static createdCount", () => {
  it("counts successful creations across subclasses", () => {
    const before = Appliance.createdCount;

    new WashingMachine("WM-001", 8);
    new Refrigerator("RF-002", 3);

    expect(Appliance.createdCount).toBe(before + 2);
  });

  it("does not count creations rejected by subclass or base validation", () => {
    const before = Appliance.createdCount;

    expect(() => new WashingMachine("WM-001", 0)).toThrowError(RangeError);
    expect(() => new Refrigerator(" ", 3)).toThrowError(/must not be blank/);

    expect(Appliance.createdCount).toBe(before);
  });
});
