import { describe, expect, it } from "vitest";
import { Plant } from "../src/plant";
import { Greenhouse } from "../src/greenhouse";
import { StaticMoistureSensor, type MoistureSensor } from "../src/moisture-sensor";
import { LogPlantAlerter, type PlantAlerter } from "../src/plant-alerter";
import { WateringService } from "../src/watering-service";

describe("Plant thirst state", () => {
  it("starts freshly watered and thirstens by days answered by itself", () => {
    const plant = new Plant("Fern", "Boston Fern");
    expect(plant.daysSinceWatered).toBe(0);
    expect(plant.isThirsty(3)).toBe(false);

    plant.advanceDay();
    plant.advanceDay();
    plant.advanceDay();
    expect(plant.isThirsty(3)).toBe(true);

    plant.water();
    expect(plant.daysSinceWatered).toBe(0);
    expect(plant.isThirsty(3)).toBe(false);
  });

  it("rejects blank facts and invalid thresholds", () => {
    expect(() => new Plant(" ", "Fern")).toThrowError(/must not be blank/);
    expect(() => new Plant("Fern", "")).toThrowError(/must not be blank/);

    const plant = new Plant("Fern", "Boston Fern");
    expect(() => plant.isThirsty(-1)).toThrowError(RangeError);
    expect(() => plant.isThirsty(1.5)).toThrowError(RangeError);
  });
});

describe("Greenhouse collection", () => {
  it("registers (creates) plants, finds them, and lists thirsty ones", () => {
    const greenhouse = new Greenhouse();
    const fern = greenhouse.registerPlant("Fern", "Boston Fern");
    const cactus = greenhouse.registerPlant("Cactus", "Golden Barrel");
    fern.advanceDay();
    fern.advanceDay();
    fern.advanceDay();

    expect(greenhouse.size).toBe(2);
    expect(greenhouse.findByName("fern")).toBe(fern);
    expect(greenhouse.thirstyPlants(3).map((p) => p.name)).toEqual(["Fern"]);
    expect(cactus.daysSinceWatered).toBe(0);
  });

  it("rejects duplicate names and protects its internal list", () => {
    const greenhouse = new Greenhouse();
    greenhouse.registerPlant("Fern", "Boston Fern");

    expect(() => greenhouse.registerPlant("fern", "Other")).toThrowError(
      /already registered/,
    );

    (greenhouse.plants as Plant[]).push(new Plant("Fake", "Fake"));
    expect(greenhouse.size).toBe(1);
  });
});

describe("StaticMoistureSensor", () => {
  it("returns copied readings and rejects unknown plants", () => {
    const readings = new Map([["Fern", 42]]);
    const sensor = new StaticMoistureSensor(readings);
    readings.set("Fern", 0);

    expect(sensor.readingFor("Fern")).toBe(42);
    expect(() => sensor.readingFor("Ghost")).toThrowError(/No moisture reading/);
    expect(() => sensor.readingFor(" ")).toThrowError(/must not be blank/);
  });

  it("rejects out-of-range readings at construction", () => {
    expect(
      () => new StaticMoistureSensor(new Map([["Fern", 101]])),
    ).toThrowError(RangeError);
    expect(
      () => new StaticMoistureSensor(new Map([["Fern", Number.NaN]])),
    ).toThrowError(RangeError);
  });
});

describe("WateringService coordination", () => {
  function setup() {
    const greenhouse = new Greenhouse();
    const fern = greenhouse.registerPlant("Fern", "Boston Fern");
    fern.advanceDay();
    fern.advanceDay();
    fern.advanceDay();
    const sensor = new StaticMoistureSensor(
      new Map([["Fern", 20]]),
    );
    const alerter = new LogPlantAlerter();
    const service = new WateringService(greenhouse, sensor, alerter, );
    return { greenhouse, fern, sensor, alerter, service };
  }

  // NOTE: threshold is per-call in checkPlantByName below.

  it("waters and alerts exactly once when moisture is below threshold", () => {
    const { fern, alerter, service } = setup();

    expect(service.checkPlantByName("Fern", 30)).toBe(true);

    expect(fern.daysSinceWatered).toBe(0);
    expect(alerter.messages).toEqual(["Watering Fern: moisture 20 below 30"]);
  });

  it("leaves a wet plant untouched and silent", () => {
    const greenhouse = new Greenhouse();
    const fern = greenhouse.registerPlant("Fern", "Boston Fern");
    fern.advanceDay();
    const alerter = new LogPlantAlerter();
    const service = new WateringService(
      greenhouse,
      new StaticMoistureSensor(new Map([["Fern", 80]])),
      alerter,
    );

    expect(service.checkPlantByName("Fern", 30)).toBe(false);
    expect(fern.daysSinceWatered).toBe(1);
    expect(alerter.messages).toEqual([]);
  });

  it("delegates sensor -> (threshold decision) -> alert in order with fakes", () => {
    const calls: string[] = [];
    const greenhouse = new Greenhouse();
    greenhouse.registerPlant("Fern", "Boston Fern");
    const sensor: MoistureSensor = {
      readingFor: (name) => {
        calls.push(`read:${name}`);
        return 10;
      },
    };
    const alerter: PlantAlerter = {
      alert: (message) => calls.push(`alert:${message}`),
    };
    const service = new WateringService(greenhouse, sensor, alerter);

    expect(service.checkPlantByName("Fern", 25)).toBe(true);
    expect(calls).toEqual(["read:Fern", "alert:Watering Fern: moisture 10 below 25"]);
  });

  it("throws for unknown plants without asking the sensor", () => {
    const calls: string[] = [];
    const greenhouse = new Greenhouse();
    const service = new WateringService(
      greenhouse,
      {
        readingFor: () => {
          calls.push("read");
          return 0;
        },
      },
      new LogPlantAlerter(),
    );

    expect(() => service.checkPlantByName("Ghost", 30)).toThrowError(/No plant named/);
    expect(calls).toEqual([]);
  });

  it("validates threshold before asking the sensor", () => {
    const { service } = setup();
    expect(() => service.checkPlantByName("Fern", 101)).toThrowError(RangeError);
    expect(() => service.checkPlantByName("Fern", Number.NaN)).toThrowError(RangeError);
  });

  it("rejects missing collaborators at construction", () => {
    expect(
      () =>
        new WateringService(
          null as unknown as Greenhouse,
          new StaticMoistureSensor(new Map()),
          new LogPlantAlerter(),
        ),
    ).toThrowError(/greenhouse is required/);
  });
});

describe("LogPlantAlerter", () => {
  it("records alerts and hands out copies", () => {
    const alerter = new LogPlantAlerter();
    alerter.alert("one");

    (alerter.messages as string[]).push("forged");

    expect(alerter.messages).toEqual(["one"]);
  });
});
