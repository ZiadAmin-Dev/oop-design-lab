import { describe, expect, it } from "vitest";
import { Bike } from "../src/bike";
import { HourlyRatePolicy, type RatePolicy } from "../src/rate-policy";
import { Rental } from "../src/rental";

function bike(): Bike {
  return new Bike("B-07", "City Cruiser");
}

function rental(ratePolicy: RatePolicy = new HourlyRatePolicy(5)): Rental {
  return new Rental("Nadia", bike(), 3, ratePolicy);
}

describe("Bike", () => {
  it("starts available with its identity and model", () => {
    const b = bike();
    expect(b.bikeId).toBe("B-07");
    expect(b.model).toBe("City Cruiser");
    expect(b.isRentedOut).toBe(false);
  });

  it.each(["", "   "])("rejects a blank bike id %j", (bikeId) => {
    expect(() => new Bike(bikeId, "City Cruiser")).toThrowError(
      /must not be blank/,
    );
  });

  it("rejects a blank model", () => {
    expect(() => new Bike("B-07", " ")).toThrowError(/must not be blank/);
  });

  it("guards its own availability transitions", () => {
    const b = bike();
    expect(() => b.returnBike()).toThrowError(/not rented out/);

    b.rentOut();
    expect(b.isRentedOut).toBe(true);
    expect(() => b.rentOut()).toThrowError(/already rented out/);

    b.returnBike();
    expect(b.isRentedOut).toBe(false);
  });
});

describe("HourlyRatePolicy", () => {
  it("charges hours multiplied by the rate", () => {
    expect(new HourlyRatePolicy(5).chargeFor(3)).toBe(15);
  });

  it.each([0, -2, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid rate %s",
    (rate) => {
      expect(() => new HourlyRatePolicy(rate)).toThrowError(RangeError);
    },
  );
});

describe("Rental collaboration", () => {
  it("delegates the charge to its rate policy collaborator", () => {
    const seen: number[] = [];
    const recording: RatePolicy = {
      chargeFor(hours: number): number {
        seen.push(hours);
        return 42;
      },
    };

    expect(rental(recording).totalCharge()).toBe(42);
    expect(seen).toEqual([3]);
  });

  it("starts by sending the bike out and finishes by bringing it back", () => {
    const b = bike();
    const r = new Rental("Nadia", b, 2, new HourlyRatePolicy(5));

    r.start();
    expect(b.isRentedOut).toBe(true);

    expect(r.finish()).toBe(10);
    expect(b.isRentedOut).toBe(false);
    expect(r.isFinished).toBe(true);
  });

  it("refuses to finish twice and to restart after finishing", () => {
    const r = rental();
    r.start();
    r.finish();

    expect(() => r.finish()).toThrowError(/already been finished/);
    expect(() => r.start()).toThrowError(/cannot be started/);
  });

  it("refuses to start twice because the bike refuses", () => {
    const r = rental();
    r.start();
    expect(() => r.start()).toThrowError(/already rented out/);
  });
});

describe("Rental construction validation", () => {
  it("rejects a blank customer name", () => {
    expect(
      () => new Rental("  ", bike(), 2, new HourlyRatePolicy(5)),
    ).toThrowError(/must not be blank/);
  });

  it.each([0, -1, 1.5, Number.NaN])("rejects invalid hours %s", (hours) => {
    expect(
      () => new Rental("Nadia", bike(), hours, new HourlyRatePolicy(5)),
    ).toThrowError(RangeError);
  });

  it("rejects a null bike or policy at run time", () => {
    expect(
      () =>
        new Rental(
          "Nadia",
          null as unknown as Bike,
          2,
          new HourlyRatePolicy(5),
        ),
    ).toThrowError(/bike is required/);
    expect(
      () =>
        new Rental("Nadia", bike(), 2, null as unknown as RatePolicy),
    ).toThrowError(/rate policy is required/);
  });
});
