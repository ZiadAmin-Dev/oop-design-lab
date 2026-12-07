import { describe, expect, it } from "vitest";
import {
  Bicycle,
  Car,
  Van,
  type RentalVehicle,
} from "../src/vehicle";
import { Fleet } from "../src/fleet";

describe("Bicycle and Car pricing", () => {
  it("prices whole days at the flat daily rate, repeatably", () => {
    const bicycle = new Bicycle("BIKE-1");
    const car = new Car("CAR-1");

    expect(bicycle.dailyPrice(3)).toBe(45);
    expect(bicycle.dailyPrice(3)).toBe(45); // query, not a counter
    expect(car.dailyPrice(2)).toBe(100);
    expect(bicycle.vehicleKind()).toBe("bicycle");
    expect(car.vehicleKind()).toBe("car");
  });
});

describe("Van pricing", () => {
  it("adds a per-kg cargo rate to the base, per day", () => {
    const van = new Van("VAN-1", 400);
    // (80 + 0.5 * 400) * 2 days = 560
    expect(van.dailyPrice(2)).toBe(560);
    expect(van.cargoKg).toBe(400);
    expect(van.vehicleKind()).toBe("van");
  });

  it("rejects invalid cargo capacities", () => {
    expect(() => new Van("VAN-1", 0)).toThrowError(RangeError);
    expect(() => new Van("VAN-1", -10)).toThrowError(RangeError);
    expect(() => new Van("VAN-1", Number.NaN)).toThrowError(RangeError);
  });
});

describe("shared base contract", () => {
  it.each([0, -1, 1.5, Number.NaN])(
    "every kind refuses rental length %s the same way",
    (days) => {
      const vehicles: RentalVehicle[] = [
        new Bicycle("BIKE-1"),
        new Car("CAR-1"),
        new Van("VAN-1", 100),
      ];

      for (const vehicle of vehicles) {
        expect(() => vehicle.dailyPrice(days)).toThrowError(RangeError);
      }
    },
  );

  it("rejects blank plates in every subclass via the base constructor", () => {
    expect(() => new Bicycle(" ")).toThrowError(/must not be blank/);
    expect(() => new Car("")).toThrowError(/must not be blank/);
    expect(() => new Van("  ", 100)).toThrowError(/must not be blank/);
  });

  it("keeps the promise through base references: finite, >= 0, stable", () => {
    const vehicles: RentalVehicle[] = [
      new Bicycle("BIKE-1"),
      new Car("CAR-1"),
      new Van("VAN-1", 400),
    ];

    for (const vehicle of vehicles) {
      const first = vehicle.dailyPrice(4);
      expect(Number.isFinite(first)).toBe(true);
      expect(first).toBeGreaterThanOrEqual(0);
      expect(vehicle.dailyPrice(4)).toBe(first);
    }
  });
});

describe("Fleet over mixed subtypes", () => {
  function filledFleet(): Fleet {
    const fleet = new Fleet();
    fleet.registerVehicle(new Van("VAN-1", 400));
    fleet.registerVehicle(new Bicycle("BIKE-1"));
    fleet.registerVehicle(new Car("CAR-1"));
    return fleet;
  }

  it("quotes every vehicle cheapest-first through the base contract", () => {
    const quotes = filledFleet().quoteFleet(2);

    expect(quotes.map((q) => q.kind)).toEqual(["bicycle", "car", "van"]);
    expect(quotes.map((q) => q.price)).toEqual([30, 100, 560]);
    expect(filledFleet().totalQuotes(2)).toBe(690);
  });

  it("registers, finds, and rejects duplicate plates", () => {
    const fleet = filledFleet();

    expect(fleet.size).toBe(3);
    expect(fleet.findByPlate("car-1")?.vehicleKind()).toBe("car");
    expect(fleet.findByPlate("missing")).toBeUndefined();
    expect(() => fleet.registerVehicle(new Car("car-1"))).toThrowError(
      /already registered/,
    );
    expect(() => fleet.registerVehicle(null as unknown as RentalVehicle)).toThrowError(
      /vehicle is required/,
    );
  });

  it("propagates invalid rental lengths from the vehicles without partial totals", () => {
    const fleet = filledFleet();
    expect(() => fleet.totalQuotes(0)).toThrowError(RangeError);
  });
});
