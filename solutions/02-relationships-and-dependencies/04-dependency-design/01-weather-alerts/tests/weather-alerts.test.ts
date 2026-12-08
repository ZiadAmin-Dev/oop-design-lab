import { describe, expect, it } from "vitest";
import {
  StaticWeatherProvider,
  type WeatherProvider,
} from "../src/weather-provider";
import { PlainTextAlertFormatter, type AlertFormatter } from "../src/alert-formatter";
import { LogAlertSender, type AlertSender } from "../src/alert-sender";
import { WeatherAlertService } from "../src/weather-alert-service";

function defaultSetup() {
  const provider = new StaticWeatherProvider(
    new Map([
      ["Cairo", 38],
      ["Alexandria", 25],
    ]),
  );
  const sender = new LogAlertSender();
  const service = new WeatherAlertService(
    provider,
    new PlainTextAlertFormatter(),
    sender,
    35,
  );
  return { provider, sender, service };
}

describe("StaticWeatherProvider", () => {
  it("returns temperatures by city and copies the supplied map", () => {
    const entries = new Map([["Cairo", 38]]);
    const provider = new StaticWeatherProvider(entries);
    entries.set("Cairo", 0);

    expect(provider.temperatureFor("Cairo")).toBe(38);
  });

  it("rejects blank cities, unknown cities, and non-finite data", () => {
    const provider = new StaticWeatherProvider(new Map([["Cairo", 38]]));

    expect(() => provider.temperatureFor(" ")).toThrowError(/must not be blank/);
    expect(() => provider.temperatureFor("Nowhere")).toThrowError(/No weather data/);
    expect(
      () => new StaticWeatherProvider(new Map([["Cairo", Number.NaN]])),
    ).toThrowError(RangeError);
  });
});

describe("WeatherAlertService (decision through contracts)", () => {
  it("alerts at/above threshold and stays silent below it", () => {
    const { sender, service } = defaultSetup();

    expect(service.checkCity("Cairo")).toBe(true);
    expect(service.checkCity("Alexandria")).toBe(false);
    expect(sender.messages).toEqual([
      "Heat alert for Cairo: 38°C (threshold 35°C)",
    ]);
  });

  it("alerts exactly at the threshold boundary", () => {
    const sender = new LogAlertSender();
    const service = new WeatherAlertService(
      { temperatureFor: () => 35 },
      new PlainTextAlertFormatter(),
      sender,
      35,
    );

    expect(service.checkCity("Border Town")).toBe(true);
    expect(sender.messages).toHaveLength(1);
  });

  it("delegates provider -> formatter -> sender in order (fake collaborators)", () => {
    const calls: string[] = [];
    const provider: WeatherProvider = {
      temperatureFor: (city) => {
        calls.push(`temperature:${city}`);
        return 40;
      },
    };
    const formatter: AlertFormatter = {
      format: (city, temp, threshold) => {
        calls.push(`format:${city}:${temp}:${threshold}`);
        return "ALERT";
      },
    };
    const sender: AlertSender = {
      send: (message) => {
        calls.push(`send:${message}`);
      },
    };
    const service = new WeatherAlertService(provider, formatter, sender, 35);

    expect(service.checkCity("Cairo")).toBe(true);
    expect(calls).toEqual([
      "temperature:Cairo",
      "format:Cairo:40:35",
      "send:ALERT",
    ]);
  });

  it("asks nobody when the city is blank", () => {
    const calls: string[] = [];
    const service = new WeatherAlertService(
      {
        temperatureFor: () => {
          calls.push("provider");
          return 99;
        },
      },
      {
        format: () => {
          calls.push("formatter");
          return "x";
        },
      },
      {
        send: () => {
          calls.push("sender");
        },
      },
      35,
    );

    expect(() => service.checkCity("  ")).toThrowError(/must not be blank/);
    expect(calls).toEqual([]);
  });

  it("propagates provider failures without formatting or sending", () => {
    const { sender, service } = defaultSetup();

    expect(() => service.checkCity("Nowhere")).toThrowError(/No weather data/);
    expect(sender.messages).toEqual([]);
  });

  it("rejects a non-finite provider temperature before formatting/sending", () => {
    const calls: string[] = [];
    const service = new WeatherAlertService(
      { temperatureFor: () => Number.NaN },
      {
        format: () => {
          calls.push("formatter");
          return "x";
        },
      },
      {
        send: () => {
          calls.push("sender");
        },
      },
      35,
    );

    expect(() => service.checkCity("Cairo")).toThrowError(/non-finite/);
    expect(calls).toEqual([]);
  });

  it("rejects missing collaborators and non-finite thresholds at construction", () => {
    const { provider } = defaultSetup();
    const formatter = new PlainTextAlertFormatter();
    const sender = new LogAlertSender();

    expect(
      () =>
        new WeatherAlertService(
          null as unknown as WeatherProvider,
          formatter,
          sender,
          35,
        ),
    ).toThrowError(/provider is required/);
    expect(
      () =>
        new WeatherAlertService(provider, formatter, sender, Number.NaN),
    ).toThrowError(RangeError);
  });
});

describe("LogAlertSender", () => {
  it("records messages and hands out copies", () => {
    const sender = new LogAlertSender();
    sender.send("one");

    (sender.messages as string[]).push("forged");

    expect(sender.messages).toEqual(["one"]);
  });
});
