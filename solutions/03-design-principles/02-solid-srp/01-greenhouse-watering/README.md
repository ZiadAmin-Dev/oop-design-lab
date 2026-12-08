# Reference Solution: Greenhouse Watering

Complete solution for the [Greenhouse Watering exercise](../../../../learning-path/03-design-principles/02-solid-srp/exercises/01-greenhouse-watering.md)
from [Stage 3, Lesson 02 — SRP](../../../../learning-path/03-design-principles/02-solid-srp/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **13 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/plant.ts` | Domain object: identity + thirst state (`advanceDay`/`water`/`isThirsty`) |
| `src/greenhouse.ts` | Creator + collection expert (register/find/thirsty list) |
| `src/moisture-sensor.ts` | Sensor contract + static-map implementation (copied, validated) |
| `src/plant-alerter.ts` | Alerter contract + recording implementation |
| `src/watering-service.ts` | Coordinator: validate → find → read → compare → water/alert |
| `tests/greenhouse-watering.test.ts` | Per-boundary rules + fail-fast sequence proofs |

## SRP split applied

| Former duty | New owner (actor) |
|---|---|
| Thirst tracking/rules | `Plant` (plant biology) |
| Registry + collection queries | `Greenhouse` (collection) |
| Soil readings | `MoistureSensor` (hardware/source) |
| Owner alerts | `PlantAlerter` (wording/channel) |
| Check-and-water workflow | `WateringService` (sequencing only) |

## Alternatives rejected

- **God GreenhouseManager** — one class, four actors, world-sized tests.
- **Service computing thirst from raw days** — plant expertise stolen by
  the coordinator (feature envy).
- **Sensor/alerter built into the greenhouse** — collection fused with
  hardware and messaging; neither swaps nor fakes cleanly.

## Honest limits

Readings are static map values (no live hardware), thresholds are
per-call policy inputs, and summaries/reports remain a future boundary.
