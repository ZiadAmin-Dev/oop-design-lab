import { describe, expect, it } from "vitest";
import {
  DigitalThermometer,
  RawAdcThermometer,
  type TemperatureSensor,
} from "../src/temperature-sensor";
import { WeatherDisplay } from "../src/weather-display";

describe("DigitalThermometer", () => {
  it("reports its Celsius value directly", () => {
    expect(new DigitalThermometer(21.5).celsius()).toBe(21.5);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    "rejects non-finite reading %s",
    (value) => {
      expect(() => new DigitalThermometer(value)).toThrowError(RangeError);
    },
  );
});

describe("RawAdcThermometer (hidden conversion)", () => {
  it("converts raw 0 to -40°C and raw 1023 to 125°C", () => {
    expect(new RawAdcThermometer(0).celsius()).toBeCloseTo(-40);
    expect(new RawAdcThermometer(1023).celsius()).toBeCloseTo(125);
  });

  it("converts a mid-range raw value with the hidden calibration", () => {
    // -40 + (512 / 1023) * 165 = 42.58...
    expect(new RawAdcThermometer(512).celsius()).toBeCloseTo(42.58, 1);
  });

  it.each([-1, 1024, 1.5, Number.NaN])(
    "rejects raw reading %s outside the ADC domain",
    (raw) => {
      expect(() => new RawAdcThermometer(raw)).toThrowError(RangeError);
    },
  );
});

describe("WeatherDisplay programmed to the abstraction", () => {
  it("displays a digital sensor without knowing it is digital", () => {
    const display = new WeatherDisplay(new DigitalThermometer(21.5));
    expect(display.show()).toBe("Temperature: 21.5°C");
  });

  it("displays a raw sensor with the identical code path", () => {
    const display = new WeatherDisplay(new RawAdcThermometer(0));
    expect(display.show()).toBe("Temperature: -40.0°C");
  });

  it("works with any object satisfying the contract (test fake)", () => {
    const fake: TemperatureSensor = { celsius: () => 7 };
    expect(new WeatherDisplay(fake).show()).toBe("Temperature: 7.0°C");
  });

  it("rejects a null sensor at construction", () => {
    expect(
      () => new WeatherDisplay(null as unknown as TemperatureSensor),
    ).toThrowError(/sensor is required/);
  });
});
