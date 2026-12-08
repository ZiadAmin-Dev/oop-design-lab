# Exercise: Greenhouse Watering

Apply Stage 3 Lesson 02 (SRP) in a new domain. A complete reference
solution is always provided under
[`solutions/`](../../../../solutions/03-design-principles/02-solid-srp/01-greenhouse-watering/README.md)
— compare your split and tests against it.

## Roadmap location

- **Stage / topic:** 3 — Design Principles / 02 SRP (Single Responsibility)
- **Prerequisites:** [Lesson 02 — SRP](../README.md),
  [Lesson 01 — GRASP](../../01-grasp/README.md)
- **Reference pages:**
  [SOLID](../../../../reference/design-principles/solid.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — the god class to retire

`GreenhouseManager` currently: registers plants, tracks days since
watering, reads soil sensors, decides thirst, waters, alerts the
owner, and prints weekly summaries. Sensor hardware changes, alert
wording changes, thirst policy changes — all edit the same class,
and testing the watering decision needs the whole greenhouse built.

## Requirements

Split by reasons to change (name each class's single actor), then implement:

- `Plant(name, species)`: domain object — validated identity,
  `daysSinceWatered` starts 0, `advanceDay()`, `water()` (reset),
  `isThirsty(thresholdDays)` expert answer (whole `>= 0` validated);
- `Greenhouse`: Creator + collection Expert — `registerPlant`
  (duplicate names rejected), `findByName`, copy-out `plants`,
  `thirstyPlants(threshold)` delegating the thirst question to plants;
- `MoistureSensor` contract + `StaticMoistureSensor(map)`: defensive
  copy, finite 0–100 readings validated, unknown/blank plants rejected;
- `PlantAlerter` contract + recording implementation (copy-out log);
- `WateringService(greenhouse, sensor, alerter)`: coordinator only —
  `checkPlantByName(name, moistureThreshold)` validates threshold
  (finite 0–100) first, finds the plant, reads the sensor, and only
  below threshold waters + alerts exactly once, returning `true`;
  above/equal returns `false` untouched.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No god manager; no service-side thirst/gauge arithmetic beyond the
  threshold comparison that is its workflow.
- Collaborators are contracts; fakes must drive the service in tests.

## Your tasks

1. List the god class's reasons to change with their actors; map each
   to its future owner before coding.
2. `Plant` alone: thirst lifecycle tested alone.
3. `Greenhouse`: registration/duplicates/thirsty query.
4. Sensor + alerter contracts with defaults (copy-safety tested).
5. Service sequencing with recording fakes (order + fail-fast logs).
6. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Reason-to-change table exists; each class names one actor.
- [ ] Plant refuses bad thresholds; watering resets its own days.
- [ ] Greenhouse duplicates rejected; snapshot array cannot corrupt it.
- [ ] Below-threshold check waters + alerts once; at/above does neither.
- [ ] Unknown plant / bad threshold: sensor & alerter untouched.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — thirst lives in the plant</summary>

`isThirsty(threshold)` reads the plant's own day counter — the
greenhouse filters by asking plants, the service never counts days.
</details>

<details>
<summary>Hint 2 — sensor is a boundary</summary>

Readings arrive as one method (`readingFor(name)`); validation of
range/finiteness belongs to the provider, blank-name rejection to
both sides of the boundary.
</details>

<details>
<summary>Hint 3 — sequence is the service</summary>

validate threshold → find plant → read moisture → compare → water →
alert. If your service computes thirst from days, a seam slipped.
</details>

<details>
<summary>Hint 4 — fakes prove the split</summary>

Literal sensor/alerter doubles recording calls prove both the happy
path order and the zero-call failure paths.
</details>

## Suggested tests

- Behavior to prove: per-boundary rules in isolation; service sequence.
- Edge cases: threshold boundaries (0, 100), moisture exactly at
  threshold (no watering), unknown plant (no sensor call), duplicates.

## Reflection

- Which actor forced your hardest boundary call?
- Where could coordinator creep start in your service? Name the line.
- What passes the “describe without *and*” test for each class now?

## Reference solution

Always provided: [Greenhouse Watering reference solution](../../../../solutions/03-design-principles/02-solid-srp/01-greenhouse-watering/README.md)
— `solutions/03-design-principles/02-solid-srp/01-greenhouse-watering/`
with its own `package.json`, `src/plant.ts`, `src/greenhouse.ts`,
`src/moisture-sensor.ts`, `src/plant-alerter.ts`,
`src/watering-service.ts`, and `tests/greenhouse-watering.test.ts`
(13 tests passing, typecheck clean).
