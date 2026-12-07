import { describe, expect, it } from "vitest";
import { SmartLight } from "../src/smart-light";
import { Room } from "../src/room";
import { HouseController } from "../src/house-controller";

function livingRoom(): Room {
  const room = new Room("Living Room");
  room.addLight("Ceiling");
  room.addLight("Reading Lamp", 40);
  return room;
}

describe("SmartLight (leaf worker)", () => {
  it("starts off at its initial brightness and toggles", () => {
    const light = new SmartLight("Desk", 60);
    expect(light.isOn).toBe(false);
    expect(light.brightness).toBe(60);

    light.turnOn();
    expect(light.isOn).toBe(true);
    light.turnOff();
    expect(light.isOn).toBe(false);
  });

  it("sets brightness only while on, within 0..100 whole numbers", () => {
    const light = new SmartLight("Desk");

    expect(() => light.setBrightness(50)).toThrowError(/while it is off/);

    light.turnOn();
    expect(() => light.setBrightness(-1)).toThrowError(RangeError);
    expect(() => light.setBrightness(101)).toThrowError(RangeError);
    expect(() => light.setBrightness(1.5)).toThrowError(RangeError);

    light.setBrightness(55);
    expect(light.brightness).toBe(55);
  });

  it("rejects blank names and invalid initial brightness", () => {
    expect(() => new SmartLight(" ")).toThrowError(/must not be blank/);
    expect(() => new SmartLight("Desk", 101)).toThrowError(RangeError);
    expect(() => new SmartLight("Desk", 2.5)).toThrowError(RangeError);
  });
});

describe("Room (collaborates by delegating to its lights)", () => {
  it("creates its lights and rejects duplicate names", () => {
    const room = livingRoom();
    expect(room.lightCount).toBe(2);
    expect(() => room.addLight("ceiling")).toThrowError(/already exists/);
  });

  it("turns on/off all its lights in one message from outside", () => {
    const room = livingRoom();

    expect(room.turnOnAllLights()).toBe(2);
    expect(room.lightsOnCount).toBe(2);
    expect(room.findLight("Reading Lamp")?.brightness).toBe(40);

    room.turnOffAllLights();
    expect(room.lightsOnCount).toBe(0);
  });

  it("finds lights by name for collaborators that truly need one", () => {
    const room = livingRoom();
    expect(room.findLight("ceiling")?.name).toBe("Ceiling");
    expect(room.findLight("missing")).toBeUndefined();
  });
});

describe("HouseController (one hop at a time)", () => {
  it("creates rooms, rejects duplicates, and tells a room to light up", () => {
    const house = new HouseController();
    const living = house.addRoom("Living Room");
    living.addLight("Ceiling");
    living.addLight("Reading Lamp");

    expect(house.turnOnRoomLights("living room")).toBe(2);
    expect(house.lightsOnCount()).toBe(2);

    expect(() => house.addRoom("Living Room")).toThrowError(/already exists/);
  });

  it("turns one room off without touching another room", () => {
    const house = new HouseController();
    const living = house.addRoom("Living Room");
    living.addLight("Ceiling");
    const bedroom = house.addRoom("Bedroom");
    bedroom.addLight("Bedside");

    house.turnOnRoomLights("Living Room");
    house.turnOnRoomLights("Bedroom");
    house.turnOffRoomLights("Living Room");

    expect(living.lightsOnCount).toBe(0);
    expect(bedroom.lightsOnCount).toBe(1);
    expect(house.lightsOnCount()).toBe(1);
  });

  it("throws for unknown rooms before delegating anything", () => {
    const house = new HouseController();
    const living = house.addRoom("Living Room");
    living.addLight("Ceiling");

    expect(() => house.turnOnRoomLights("Kitchen")).toThrowError(/No room named/);
    expect(living.lightsOnCount).toBe(0);
  });

  it("keeps collaboration one hop deep: restructuring rooms cannot break bulb callers via the controller", () => {
    // The public collaboration surface is HouseController -> Room.
    // Bulbs are reached only inside Room; this test drives the whole
    // house through controller messages alone.
    const house = new HouseController();
    const hall = house.addRoom("Hall");
    hall.addLight("Hall Light");
    hall.addLight("Porch Light");

    house.turnOnRoomLights("Hall");
    expect(house.lightsOnCount()).toBe(2);

    house.turnOffRoomLights("Hall");
    expect(house.lightsOnCount()).toBe(0);
  });
});
