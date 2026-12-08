import { describe, expect, it } from "vitest";
import {
  AlarmSystem,
  type AlarmDevice,
  type SmokeSensor,
} from "../src/alarm-system";
import { Siren, StrobeLight } from "../src/devices";
import { ManualSmokeSensor } from "../src/manual-smoke-sensor";

describe("AlarmSystem policy (high level)", () => {
  it("stays silent and never asks the device when there is no smoke", () => {
    const siren = new Siren();
    const system = new AlarmSystem(new ManualSmokeSensor(false), siren);

    expect(system.checkAndAlarm()).toBe(false);
    expect(siren.isSounding).toBe(false);
  });

  it("activates the device exactly when smoke is detected", () => {
    const siren = new Siren();
    const system = new AlarmSystem(new ManualSmokeSensor(true), siren);

    expect(system.checkAndAlarm()).toBe(true);
    expect(siren.isSounding).toBe(true);
  });

  it("delegates sensor -> device in order, provable with fakes", () => {
    const calls: string[] = [];
    const sensor: SmokeSensor = {
      smokeDetected: () => {
        calls.push("sense");
        return true;
      },
    };
    const device: AlarmDevice = {
      activate: () => {
        calls.push("activate");
        return "NOW";
      },
    };
    const system = new AlarmSystem(sensor, device);

    expect(system.checkAndAlarm()).toBe(true);
    expect(calls).toEqual(["sense", "activate"]);
  });

  it("never activates (or even senses beyond the check) on the no-smoke path", () => {
    const calls: string[] = [];
    const system = new AlarmSystem(
      {
        smokeDetected: () => {
          calls.push("sense");
          return false;
        },
      },
      {
        activate: () => {
          calls.push("activate");
          return "NOW";
        },
      },
    );

    expect(system.checkAndAlarm()).toBe(false);
    expect(calls).toEqual(["sense"]); // device untouched
  });

  it("rejects null collaborators at construction", () => {
    expect(
      () =>
        new AlarmSystem(
          null as unknown as SmokeSensor,
          new Siren(),
        ),
    ).toThrowError(/smoke sensor is required/);
    expect(
      () =>
        new AlarmSystem(
          new ManualSmokeSensor(),
          null as unknown as AlarmDevice,
        ),
    ).toThrowError(/alarm device is required/);
  });
});

describe("low-level devices (details behind the contract)", () => {
  it("Siren tracks its sounding state across activations", () => {
    const siren = new Siren();
    expect(siren.isSounding).toBe(false);
    expect(siren.activate()).toBe("SIREN sounding");
    expect(siren.isSounding).toBe(true);
    expect(siren.activate()).toBe("SIREN sounding"); // idempotent re-activation
  });

  it("StrobeLight counts flashes per activation", () => {
    const strobe = new StrobeLight();
    expect(strobe.activate()).toBe("STROBE flashing (3 flashes)");
    expect(strobe.activate()).toBe("STROBE flashing (6 flashes)");
    expect(strobe.flashes).toBe(6);
  });

  it("both devices slot into the same policy unchanged (swap proof)", () => {
    const sensor = new ManualSmokeSensor(true);

    const withSiren = new AlarmSystem(sensor, new Siren());
    const withStrobe = new AlarmSystem(sensor, new StrobeLight());

    expect(withSiren.checkAndAlarm()).toBe(true);
    expect(withStrobe.checkAndAlarm()).toBe(true);
  });
});

describe("ManualSmokeSensor", () => {
  it("starts clear by default and flips on operator command", () => {
    const sensor = new ManualSmokeSensor();
    expect(sensor.smokeDetected()).toBe(false);

    sensor.setSmokeDetected(true);
    expect(sensor.smokeDetected()).toBe(true);
  });
});
