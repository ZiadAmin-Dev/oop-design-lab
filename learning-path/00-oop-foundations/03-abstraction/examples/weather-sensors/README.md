# Example: Weather Sensors — Abstraction

A small, self-contained lab for
[Lesson 03 — Abstraction](../../README.md). One contract
(`TemperatureSensor.celsius()`), two hidden mechanisms, one caller
that cannot tell them apart.

## Run it

From this folder (`examples/weather-sensors/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **14 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/temperature-sensor.ts` | `TemperatureSensor` contract + `DigitalThermometer` + `RawAdcThermometer` (hidden calibration) |
| `src/weather-display.ts` | Caller programmed to the contract only |
| `tests/weather-sensors.test.ts` | Conversion endpoints, domain guards, fake-sensor swap proofs |

## What to notice, idea by idea

1. **Contract first** — the interface fits in one line; everything
   messy (ADC ranges, formulas) lives behind implementations.
2. **Caller independence** — `WeatherDisplay` runs identical code for
   digital, raw, and fake sensors; tests prove all three.
3. **Encapsulation inside abstraction** — each implementation guards
   its own domain (finite Celsius; whole raw 0–1023).
4. **Localization of change** — recalibrating the raw sensor touches
   one method in one class; callers cannot tell and do not care.

## Try this before reading the tests

Predict, then run:

1. Raw 0 and raw 1023 through the display — outputs?
2. Hand the display `{ celsius: () => 7 }` — any display edits needed?
3. Reject raw 1024 and NaN digital — which class refuses each?
4. Add a Fahrenheit-internal sensor in a scratch file — who changes?

## Honest limits of this lab

- Linear calibration is a teaching simplification of real ADC curves.
- One unit (Celsius) is the contract; multi-unit needs are a boundary
  design question for Stage 1, not a display hack.
- No sampling timing/averaging — mechanism details that belong
  behind this same contract if they ever matter.
