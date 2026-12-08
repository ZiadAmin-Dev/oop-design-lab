import { describe, expect, it } from "vitest";
import { InMemoryVanRoster } from "../src/van-roster";
import { FixedTrafficFeed } from "../src/traffic-feed";
import { RecordingFuelCard } from "../src/fuel-card";
import { MemoryLabelPrinter } from "../src/label-printer";
import { DeliveryDesk } from "../src/delivery-desk";

function setup() {
  const van = new InMemoryVanRoster();
  const traffic = new FixedTrafficFeed();
  const fuelCard = new RecordingFuelCard();
  const printer = new MemoryLabelPrinter();
  const desk = new DeliveryDesk(van, traffic, fuelCard, printer);
  return { desk, van, traffic, fuelCard, printer };
}

describe("stand-ins (classified boundary implementations)", () => {
  it("van roster tracks availability and can be released", () => {
    const van = new InMemoryVanRoster();
    expect(van.vanAvailable()).toBe(true);
    van.markVanUsed();
    expect(van.vanAvailable()).toBe(false);
    van.releaseVan();
    expect(van.vanAvailable()).toBe(true);
  });

  it("fuel card numbers payments, declines exactly once, validates", () => {
    const card = new RecordingFuelCard();
    expect(card.payFuel(400)).toBe("FUEL-1");
    card.declineNextPayment();
    expect(() => card.payFuel(400)).toThrowError(/declined/);
    expect(card.payFuel(400)).toBe("FUEL-2");
    expect(() => card.payFuel(-1)).toThrowError(RangeError);
  });
});

describe("DeliveryDesk sequencing (refusals before side effects)", () => {
  it("happy path: pays fuel, uses the van, prints the label", () => {
    const { desk, van, fuelCard, printer } = setup();

    const label = desk.placeDelivery("12 Rose Street", 10);

    expect(label).toBe("Delivery to 12 Rose Street — 10 km (fuel FUEL-1)");
    expect(van.vanAvailable()).toBe(false);
    expect(fuelCard.payments).toEqual(["FUEL-1"]);
    expect(printer.lines).toEqual([label]);
  });

  it("no van available: refuses before fuel or printing", () => {
    const { desk, fuelCard, printer } = setup();
    desk.placeDelivery("1 First Street", 5);

    expect(() => desk.placeDelivery("2 Second Street", 5)).toThrowError(
      /No van is available/,
    );
    expect(fuelCard.payments).toEqual(["FUEL-1"]);
    expect(printer.lines).toHaveLength(1);
  });

  it("heavy traffic: refuses before fuel, van use, or printing", () => {
    const { desk, van, traffic, fuelCard, printer } = setup();
    traffic.setClear(false);

    expect(() => desk.placeDelivery("12 Rose Street", 10)).toThrowError(
      /Traffic is too heavy/,
    );
    expect(van.vanAvailable()).toBe(true);
    expect(fuelCard.payments).toEqual([]);
    expect(printer.lines).toEqual([]);
  });

  it("declined fuel payment leaves van and printer untouched", () => {
    const { desk, van, fuelCard, printer } = setup();
    fuelCard.declineNextPayment();

    expect(() => desk.placeDelivery("12 Rose Street", 10)).toThrowError(/declined/);
    expect(van.vanAvailable()).toBe(true);
    expect(printer.lines).toEqual([]);
  });

  it("rejects invalid address/distance/rate before collaborators", () => {
    const { desk, van, fuelCard, printer } = setup();

    expect(() => desk.placeDelivery(" ", 10)).toThrowError(/must not be blank/);
    expect(() => desk.placeDelivery("12 Rose Street", 0)).toThrowError(RangeError);
    expect(() => desk.placeDelivery("12 Rose Street", 1.5)).toThrowError(RangeError);

    expect(van.vanAvailable()).toBe(true);
    expect(fuelCard.payments).toEqual([]);
    expect(printer.lines).toEqual([]);
  });

  it("rejects missing collaborators and invalid fuel rate", () => {
    const { desk } = setup();
    expect(desk).toBeDefined();

    expect(
      () =>
        new DeliveryDesk(
          new InMemoryVanRoster(),
          null as unknown as FixedTrafficFeed,
          new RecordingFuelCard(),
          new MemoryLabelPrinter(),
        ),
    ).toThrowError(/traffic feed is required/);

    expect(
      () =>
        new DeliveryDesk(
          new InMemoryVanRoster(),
          new FixedTrafficFeed(),
          new RecordingFuelCard(),
          new MemoryLabelPrinter(),
          0,
        ),
    ).toThrowError(RangeError);
  });
});
