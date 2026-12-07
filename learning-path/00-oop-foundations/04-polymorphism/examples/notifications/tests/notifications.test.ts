import { describe, expect, it } from "vitest";
import {
  EmailChannel,
  PushChannel,
  SmsChannel,
  type NotificationChannel,
} from "../src/notification-channel";
import { Notifier } from "../src/notifier";

describe("concrete channels", () => {
  it("formats an email result", () => {
    expect(new EmailChannel().send("nadia@example.com", "hi")).toBe(
      "EMAIL to nadia@example.com: hi",
    );
  });

  it("formats an SMS result", () => {
    expect(new SmsChannel().send("+20100", "hi")).toBe("SMS to +20100: hi");
  });

  it("formats a push result", () => {
    expect(new PushChannel().send("device-42", "hi")).toBe(
      "PUSH to device-42: hi",
    );
  });

  it.each(["", "   "])("rejects a blank recipient %j in every channel", (recipient) => {
    const channels: NotificationChannel[] = [
      new EmailChannel(),
      new SmsChannel(),
      new PushChannel(),
    ];
    for (const channel of channels) {
      expect(() => channel.send(recipient, "hi")).toThrowError(
        /must not be blank/,
      );
    }
  });

  it("rejects a blank message in every channel", () => {
    const channels: NotificationChannel[] = [
      new EmailChannel(),
      new SmsChannel(),
      new PushChannel(),
    ];
    for (const channel of channels) {
      expect(() => channel.send("someone", "  ")).toThrowError(
        /must not be blank/,
      );
    }
  });

  it("lets each channel enforce its own recipient rule", () => {
    expect(() => new EmailChannel().send("not-an-email", "hi")).toThrowError(
      /must contain '@'/,
    );
    expect(() => new SmsChannel().send("nadia", "hi")).toThrowError(
      /digits/,
    );
    // Push accepts any non-blank id, including the ones above:
    expect(new PushChannel().send("nadia", "hi")).toBe("PUSH to nadia: hi");
  });
});

describe("polymorphic broadcast through the interface", () => {
  it("stops at the first refusing channel (fail-fast through the interface)", () => {
    const notifier = new Notifier([
      new EmailChannel(),
      new SmsChannel(),
      new PushChannel(),
    ]);

    // One broadcast call asks every channel with the same recipient;
    // the email channel is asked first and refuses this shape.
    expect(() => notifier.broadcast("device-42", "meeting moved")).toThrowError(
      /must contain '@'/,
    );
  });

  it("sends through every channel in order when recipients are valid per channel", () => {
    const calls: string[] = [];
    const fake = (label: string): NotificationChannel => ({
      send: (recipient, message) => {
        calls.push(label);
        return `${label}:${recipient}:${message}`;
      },
    });
    const notifier = new Notifier([fake("A"), fake("B"), fake("C")]);

    expect(notifier.broadcast("nadia", "hi")).toEqual([
      "A:nadia:hi",
      "B:nadia:hi",
      "C:nadia:hi",
    ]);
    expect(calls).toEqual(["A", "B", "C"]);
  });

  it("accepts new channel kinds without modifying Notifier (open/closed)", () => {
    const carrierPigeon: NotificationChannel = {
      send: (recipient, message) => `PIGEON to ${recipient}: ${message}`,
    };
    const notifier = new Notifier([new PushChannel(), carrierPigeon]);

    expect(notifier.broadcast("roof-9", "coo")).toEqual([
      "PUSH to roof-9: coo",
      "PIGEON to roof-9: coo",
    ]);
  });

  it("reference the concrete types only where construction happens", () => {
    // Upcasting: concrete objects stored as the interface type.
    const channels: NotificationChannel[] = [
      new EmailChannel(),
      new PushChannel(),
    ];
    expect(channels[0]!.send("a@b.co", "x")).toContain("EMAIL");
    expect(channels[1]!.send("dev-1", "x")).toContain("PUSH");
  });
});

describe("Notifier construction", () => {
  it("rejects an empty channel list", () => {
    expect(() => new Notifier([])).toThrowError(/At least one/);
  });

  it("rejects null entries at run time", () => {
    expect(
      () =>
        new Notifier([
          new PushChannel(),
          null as unknown as NotificationChannel,
        ]),
    ).toThrowError(/must not be null/);
  });

  it("copies the channel list so later caller mutation cannot change it", () => {
    const channels: NotificationChannel[] = [new PushChannel()];
    const notifier = new Notifier(channels);
    channels.push(new EmailChannel());

    expect(notifier.broadcast("dev-1", "hi")).toEqual(["PUSH to dev-1: hi"]);
  });
});

describe("safe narrowing vs blind assertion", () => {
  it("narrows with instanceof before using subtype members", () => {
    const channel: NotificationChannel = new EmailChannel();

    if (channel instanceof EmailChannel) {
      expect(channel.send("a@b.co", "hi")).toContain("EMAIL");
    } else {
      throw new Error("expected EmailChannel");
    }
  });
});
