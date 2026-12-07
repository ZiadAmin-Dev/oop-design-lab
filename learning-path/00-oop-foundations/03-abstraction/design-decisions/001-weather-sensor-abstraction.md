# Design Decision 001: Weather Sensor Abstraction for Lesson 03

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Lesson 02 (Encapsulation, alone) hid state behind behavior. Lesson 03
(Abstraction, alone) must teach the other half of hiding: a simple
public contract with mechanism behind it, swappable implementations,
and leaky-abstraction symptoms — runnable, with a caller that provably
cannot tell implementations apart. Temperature sensing fits: one
domain question ("how warm, in Celsius?"), two genuinely different
mechanisms (direct digital vs. raw ADC + calibration).

## Decision

- Publish one contract, `TemperatureSensor.celsius(): number`, as an
  interface (capability-only sharing; no state or workflow to inherit);
- hide each mechanism inside its implementation: `DigitalThermometer`
  stores Celsius directly, `RawAdcThermometer` stores a whole raw
  0–1023 reading and converts via a private linear calibration;
- each implementation guards its own domain at construction
  (finite Celsius; whole in-range raw), independently of callers;
- `WeatherDisplay` depends only on the contract (null-guarded
  injection), formatting whatever Celsius answer it receives.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Caller-side kind switch with duplicated conversion | Mechanism/formula leaks into every caller; new hardware edits all of them |
| One sensor class with mode flag | Internal kind branches; raw values still surface at edges |
| Abstract base class for sensors | Nothing shared but the promise — a hierarchy would force unrelated hardware into a family |

## Consequences

- **Gains:** hardware swaps and test fakes require zero caller edits;
  calibration localized to one method; contract-first design is
  directly testable (fake sensor in tests).
- **Costs / limits:** contract design is load-bearing — a leaky or fat
  contract would poison every implementation; linear calibration is a
  simplification of real ADC behavior.
- **Follow-ups:** Lesson 04 (Inheritance) builds subtype relationships
  on such contracts; Lesson 05 (Composition) assembles wholes from
  contract-typed parts; Stage 1 formalizes contract/boundary design.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/weather-sensors/README.md](../examples/weather-sensors/README.md)
- Previous lesson: [../../02-encapsulation/README.md](../../02-encapsulation/README.md)
