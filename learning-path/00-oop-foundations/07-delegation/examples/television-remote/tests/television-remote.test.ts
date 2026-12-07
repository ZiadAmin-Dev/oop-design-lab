import { describe, expect, it } from "vitest";
import { Television } from "../src/television";
import { RemoteControl } from "../src/remote-control";

describe("Television (the worker)", () => {
  it("starts off, on channel 1, volume 10", () => {
    const tv = new Television();
    expect(tv.isOn).toBe(false);
    expect(tv.channel).toBe(1);
    expect(tv.volume).toBe(10);
  });

  it("refuses channel and volume changes while off", () => {
    const tv = new Television();
    expect(() => tv.channelUp()).toThrowError(/while the television is off/);
    expect(() => tv.setVolume(20)).toThrowError(/while the television is off/);
  });

  it("changes channel and volume while on, clamped to range", () => {
    const tv = new Television();
    tv.turnOn();

    expect(tv.channelUp()).toBe(2);
    expect(tv.channelDown()).toBe(1);
    expect(tv.channelDown()).toBe(1); // clamped at minimum, no wrap
    expect(tv.setVolume(42)).toBe(42);
  });

  it.each([-1, 101, 1.5, Number.NaN])(
    "rejects invalid volume %s while on",
    (volume) => {
      const tv = new Television();
      tv.turnOn();
      expect(() => tv.setVolume(volume)).toThrowError(RangeError);
      expect(tv.volume).toBe(10);
    },
  );
});

describe("RemoteControl (the delegator)", () => {
  it("delegates power presses to the television", () => {
    const tv = new Television();
    const remote = new RemoteControl(tv);

    expect(remote.pressPower()).toBe(true);
    expect(tv.isOn).toBe(true);
    expect(remote.pressPower()).toBe(false);
    expect(tv.isOn).toBe(false);
  });

  it("delegates channel presses and returns the new channel", () => {
    const tv = new Television();
    const remote = new RemoteControl(tv);
    remote.pressPower();

    expect(remote.pressChannelUp()).toBe(2);
    expect(remote.pressChannelUp()).toBe(3);
    expect(remote.pressChannelDown()).toBe(2);
    expect(tv.channel).toBe(2);
  });

  it("adds a user-level guard: channel presses are refused BEFORE delegation while off", () => {
    const tv = new Television();
    const remote = new RemoteControl(tv);

    expect(() => remote.pressChannelUp()).toThrowError(
      /Turn the television on/,
    );
    expect(tv.channel).toBe(1); // untouched: nothing was delegated
  });

  it("delegates volume presses with clamping at the edges", () => {
    const tv = new Television();
    const remote = new RemoteControl(tv);
    remote.pressPower();

    expect(remote.pressVolumeUp()).toBe(11);
    expect(remote.pressVolumeDown()).toBe(10);
    tv.setVolume(100);
    expect(remote.pressVolumeUp()).toBe(100);
    tv.setVolume(0);
    expect(remote.pressVolumeDown()).toBe(0);
  });

  it("controls only its own television: two remotes, two TVs, no cross-talk", () => {
    const livingRoom = new Television();
    const bedroom = new Television();
    const livingRemote = new RemoteControl(livingRoom);
    new RemoteControl(bedroom); // bedroom remote exists but is unused here

    livingRemote.pressPower();
    livingRemote.pressChannelUp();

    expect(livingRoom.isOn).toBe(true);
    expect(livingRoom.channel).toBe(2);
    expect(bedroom.isOn).toBe(false);
    expect(bedroom.channel).toBe(1);
  });

  it("rejects a null television at construction", () => {
    expect(
      () => new RemoteControl(null as unknown as Television),
    ).toThrowError(/television is required/);
  });

  it("owns no channel/volume state of its own: reads always come from the TV", () => {
    const tv = new Television();
    const remote = new RemoteControl(tv);
    remote.pressPower();
    tv.setVolume(77); // changed directly on the TV

    // The remote's next volume press starts from the TV's 77.
    expect(remote.pressVolumeUp()).toBe(78);
  });
});
