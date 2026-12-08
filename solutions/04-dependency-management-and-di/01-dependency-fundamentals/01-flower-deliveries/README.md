# Reference Solution: Flower Deliveries

Complete solution for the [Flower Deliveries exercise](../../../../learning-path/04-dependency-management-and-di/01-dependency-fundamentals/exercises/01-flower-deliveries.md)
from [Stage 4, Lesson 01 — Dependency Fundamentals](../../../../learning-path/04-dependency-management-and-di/01-dependency-fundamentals/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **8 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/van-roster.ts` | `VanRoster` contract + in-memory impl (business concept, infra impl) |
| `src/traffic-feed.ts` | `TrafficFeed` contract + fixed impl (external information) |
| `src/fuel-card.ts` | `FuelCard` contract + recording/declining impl (external vendor) |
| `src/label-printer.ts` | `LabelPrinter` contract + memory impl (infrastructure device) |
| `src/delivery-desk.ts` | Dispatch policy: refusals before fuel/print side effects |
| `src/validation.ts` | Shared guards, one home |
| `tests/flower-deliveries.test.ts` | Sequencing proofs under every refusal |

## Dependency inventory

| Dependency | Direct | Compile-time face (knows) | Runtime face (runs on) | Classification |
|---|---|---|---|---|
| VanRoster | yes | `VanRoster` | `InMemoryVanRoster` | business concept / infrastructure impl |
| TrafficFeed | yes | `TrafficFeed` | `FixedTrafficFeed` | external information |
| FuelCard | yes | `FuelCard` | `RecordingFuelCard` | external vendor |
| LabelPrinter | yes | `LabelPrinter` | `MemoryLabelPrinter` | infrastructure device |
| Vendor SDK / network | indirect (via real gateway) | — | fuel-card vendor stack | external (transitive) |

The desk knows only the four contracts; every runtime face is chosen
at assembly, so swaps and fakes never edit `DeliveryDesk`.

## Alternatives rejected

- **Desk constructs its roster/feed/card/printer** — dependencies
  hidden and unclassifiable; vendor changes reopen the policy.
- **Environment-variable fuel balance read deep in a helper** —
  ambient dependency invisible to the graph and to tests.
- **DI container in this lesson** — wiring mechanism before learners
  can inventory/classify what is being wired (Lesson 02's job).

## Honest limits

One van, in-memory stand-ins, fixed fuel rate — teaching mechanisms
behind contracts. Charge-then-mark-used is not atomic; a real
dispatch board and payment transaction are backend concerns (Stage 10).
