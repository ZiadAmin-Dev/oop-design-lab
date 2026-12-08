# Exercise: Weather Alerts

Apply Stage 2 Lesson 04 in a new domain. A complete reference solution
is always provided under
[`solutions/`](../../../../solutions/02-relationships-and-dependencies/04-dependency-design/01-weather-alerts/README.md)
— compare your dependency graph and tests against it.

## Roadmap location

- **Stage / topic:** 2 — Relationships & Dependencies / 04 Dependency Design
- **Prerequisites:** [Lesson 04 — Dependency Design](../README.md)
- **Reference pages:**
  [class diagram notation](../../../../reference/uml/class-diagrams.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — aim the arrows before coding

A weather service alerts cities whose temperature reaches a heat
threshold. Three things will certainly change: where readings come
from (today a static table, tomorrow a weather API), how alerts are
worded, and where they are delivered. The decision logic — *alert at
or above threshold, fail fast otherwise* — must not care.

## Requirements

Draw the dependency graph first (dependent → dependee arrows), then
implement with tests:

- `WeatherProvider` contract: `temperatureFor(city): number`;
  `StaticWeatherProvider(map)` — defensive copy, finite temperatures
  validated, unknown/blank cities rejected;
- `AlertFormatter` contract: `format(city, temperature, threshold)`;
  plain-text implementation;
- `AlertSender` contract: `send(message)`; recording-log implementation;
- `WeatherAlertService(provider, formatter, sender, threshold)`:
  null-guarded injection, finite threshold; `checkCity(city)` —
  blank city refused before asking the provider, alert iff
  `temperature >= threshold` (formatter+sender exactly once),
  non-finite provider temperatures refused before formatting.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- Service depends on contracts only — no concrete classes, no globals.
- Each contract as small as the job allows (one method each).

## Your tasks

1. Draw arrows: service → contracts ← implementations. Mark stable vs.
   volatile boxes.
2. Provider + formatter + sender (each tested alone, incl. copy-safety).
3. Service sequencing with recording fakes for all three contracts.
4. Boundary tests: exactly-at-threshold alerts; just-below stays silent.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Graph drawn before code; every arrow lands on a contract.
- [ ] Alert fires at threshold, silence below — both asserted.
- [ ] Blank city / non-finite temperature: zero formatter/sender calls.
- [ ] Unknown city propagates the provider error; nothing sent.
- [ ] Fake implementations drive the service unmodified.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — stable core, volatile edges</summary>

Threshold comparison + sequencing are the stable core. Provider
source, wording, channel are edges — contracts at each edge.
</details>

<details>
<summary>Hint 2 — validate before delegating</summary>

Blank city and non-finite temperature refusals happen in the service
before formatter/sender are touched — recording fakes prove it.
</details>

<details>
<summary>Hint 3 — copy the map</summary>

`StaticWeatherProvider` copies entries at construction (and validates
finiteness per entry) so caller mutation cannot rewrite weather history.
</details>

<details>
<summary>Hint 4 — fakes are the proof</summary>

Literal-object implementations for all three contracts, asserting the
call sequence — if the service needed edits for them, coupling leaked.
</details>

## Suggested tests

- Behavior to prove: alert boundary; silent below threshold; delegation order.
- Edge cases: blank city, unknown city, NaN temperature from a fake
  provider, null collaborators, non-finite threshold.

## Reflection

- Draw your graph again after coding: any arrow landing on a concrete
  class that should not be there? Defend or invert it.
- Which transitive dependencies did your design *avoid* (file formats,
  network clients)? Name the radius saved.
- What second contract would a real weather API need (units? forecasts?)
  — and when would adding it stop being YAGNI?

## Reference solution

Always provided: [Weather Alerts reference solution](../../../../solutions/02-relationships-and-dependencies/04-dependency-design/01-weather-alerts/README.md)
— `solutions/02-relationships-and-dependencies/04-dependency-design/01-weather-alerts/`
with its own `package.json`, `src/weather-provider.ts`,
`src/alert-formatter.ts`, `src/alert-sender.ts`,
`src/weather-alert-service.ts`, and
`tests/weather-alerts.test.ts` (10 tests passing, typecheck clean).
