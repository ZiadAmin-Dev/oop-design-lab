# Reference Solution: Weather Alerts

Complete solution for the [Weather Alerts exercise](../../../../learning-path/02-relationships-and-dependencies/04-dependency-design/exercises/01-weather-alerts.md)
from [Stage 2, Lesson 04 — Dependency Design](../../../../learning-path/02-relationships-and-dependencies/04-dependency-design/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **10 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/weather-provider.ts` | `WeatherProvider` contract + `StaticWeatherProvider` (copied map, validated temps) |
| `src/alert-formatter.ts` | `AlertFormatter` contract + plain-text implementation |
| `src/alert-sender.ts` | `AlertSender` contract + recording log implementation |
| `src/weather-alert-service.ts` | Stable core: validate → temperature → threshold → format → send |
| `tests/weather-alerts.test.ts` | Boundary, ordering, fail-fast, and fake-swap proofs |

## Dependency graph (as designed)

```text
WeatherAlertService ──▶ WeatherProvider ◀── StaticWeatherProvider
                    ──▶ AlertFormatter  ◀── PlainTextAlertFormatter
                    ──▶ AlertSender     ◀── LogAlertSender
```

Arrows point dependent → dependee. The service lands only on the
three contracts; a weather-API provider, new wording, or a push
channel each change exactly one implementation box.

## Alternatives rejected

- **Service reading a concrete map/API directly** — provider mechanism
  (and its failure shapes) leak into the decision core.
- **Threshold/format constants inside the service** — volatile policy
  hard-coded in stable code; tuning requires core edits.
- **Swallowing provider errors into “no alert”** — unknown cities become
  silent false-negatives; fail-fast propagation keeps them visible.

## Honest limits

Synchronous in-memory data; real provider faults/timeouts/caching are
Stage 10 edges behind the same contract. Threshold is a single number —
per-city thresholds would be policy data, not new coupling.
