# Lesson: Abstraction

Abstraction: public interface vs. implementation, hiding complexity
behind a simple contract, swappable implementations, and what
abstraction is not.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/03-abstraction/`
- **Prerequisites:** [Lesson 02 — Encapsulation](../02-encapsulation/README.md)
  (hiding *state*); this lesson hides *mechanism* behind a contract.
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- separate a class's public interface (the contract) from its
  implementation (the mechanism);
- explain abstraction as *hiding complexity behind a simple promise*;
- swap implementations behind one contract without touching callers;
- distinguish abstraction (design) from the `interface`/`abstract`
  keywords (one way to express it);
- recognize leaky abstractions that expose mechanism and break.

---

## 1. Problem / motivation

A weather display shows temperature in Celsius. Behind it sit two kinds
of sensor hardware:

- a **digital** thermometer that already reports Celsius;
- a **raw ADC** sensor that reports an integer 0–1023, convertible only
  via a calibration formula (`-40 + raw/1023 × 165`).

First version, no abstraction — display code knows both mechanisms:

```typescript
function showTemperature(sensor: DigitalThermometer | RawAdcThermometer): string {
  const celsius =
    sensor instanceof DigitalThermometer
      ? sensor.readCelsius()
      : -40 + (sensor.readRaw() / 1023) * 165; // formula duplicated here...
  // ...and in the logger, and in the alarm check, and in every caller.
}
```

Feel the pain:

1. **Mechanism leaks into every caller.** Each consumer must know both
   hardware kinds and the conversion math.
2. **A third sensor kind edits every caller.** Wireless sensors? A
   central switch grows again (Lesson 04's type-switch pain, early).
3. **Hardware detail becomes public API.** Callers start depending on
   raw ranges and formulas — swapping hardware now breaks the app.

The abstraction answer: **publish one simple contract — “a temperature
in Celsius” — and hide each mechanism behind it.** Callers ask for
Celsius; sensors decide how that answer is produced.

**Pause and predict:** if tomorrow the raw sensor's calibration formula
changes, how many caller files should need edits in each design?

---

## 2. Concept explanation

### 2.1 Public interface vs. implementation

Every well-abstracted component presents two faces:

- **Public interface (the contract):** names, signatures, units, and
  promises callers may rely on — here, one method:
  `celsius(): number` returning a finite Celsius temperature.
- **Implementation (the mechanism):** everything else — stored raw
  values, calibration constants, conversion arithmetic, storage layout.
  Callers must not depend on any of it.

The test of a clean split: *can the implementation be replaced without
a single caller changing?* If yes, you have an abstraction. If callers
break, mechanism leaked.

### 2.2 Abstraction is hiding complexity, not adding types

Abstraction means **presenting the essential service while hiding the
messy how**. A temperature in Celsius is the essential idea; ADC ranges
and calibration curves are the mess. Good abstractions share observable
traits across good designs (from this curriculum's teaching rules):

- the contract is smaller and simpler than any implementation;
- implementations can vary independently behind it;
- callers get *more* leverage (swap, fake, substitute) with *less*
  knowledge.

An `interface` keyword is one way to *state* a contract in TypeScript —
it is not abstraction itself. A class can offer a clean abstraction
with no interface at all (Lesson 02's cart does), and an interface can
leak mechanism badly (a contract exposing `readRawAdc(): number`
abstracts nothing).

### 2.3 Swappable implementations: the payoff proof

When implementations hide behind one contract, three things become
cheap:

1. **Hardware/library swaps** — digital today, raw tomorrow, wireless
   next quarter; callers untouched.
2. **Test doubles** — a fake sensor (`{ celsius: () => 7 }`) substitutes
   in tests with no hardware and no subclassing ceremony.
3. **Upgrades in place** — the raw sensor's formula can be recalibrated
   internally; every caller benefits without recompiling its logic.

This is polymorphism's quieter sibling: Lesson 04 studies dispatch
itself; here the star is the *stability of the contract* while
implementations churn behind it.

### 2.4 Abstraction vs. encapsulation (two halves of hiding)

Students merge these constantly; keep them apart:

| | Encapsulation (Lesson 02) | Abstraction (this lesson) |
|---|---|---|
| Hides | **State** — what the object holds | **Mechanism** — how the service is produced |
| Guards | Invariants (valid states only) | Simplicity (callers need less knowledge) |
| Cart/Weather example | `#lines` unreachable; copies out | `celsius()` promise; ADC formula hidden |
| Broken when | Leaky getter exposes the list | Contract exposes raw values/formulas |

A component usually needs both: hidden state *and* a simple contract.
Lesson 02 built the first; this lesson builds the second on top.

### 2.5 Leaky abstractions: when the mechanism shows through

An abstraction **leaks** when callers must know implementation detail
to use it correctly. Symptoms:

- callers must pre-convert units, handle raw ranges, or call setup
  methods in a magic order the contract never promised;
- error types/messages expose internals callers must parse;
- performance characteristics (linear scan vs. index) become
  correctness requirements because callers depend on result *order*
  the contract never promised.

Leaks are not caused by bad keywords; they are caused by designing the
contract around the mechanism instead of around the caller's need.
Design contracts caller-first: *what question are callers asking?*

### 2.6 What abstraction does not solve

- It does not choose the right contract — that is still design work
  (Stage 1 develops it into responsibility assignment).
- It does not make implementations equal: equal *promises*, different
  costs/accuracies — choosing remains a real decision (§4).
- Adding an interface everywhere “for abstraction” is ceremony without
  payoff when there is one implementation and no variation coming
  (YAGNI — Stage 1, Lesson 06).

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/weather-sensors/`](./examples/weather-sensors/README.md).

### Step A — The contract: one promise, no mechanism

```typescript
export interface TemperatureSensor {
  celsius(): number;
}
```

Everything a caller may know fits in that signature: a finite Celsius
number. ADC ranges, direct readings, calibration — none of it exists
at this layer.

### Step B — Two implementations, same promise

```typescript
export class DigitalThermometer implements TemperatureSensor {
  #celsius: number;

  constructor(celsius: number) {
    if (!Number.isFinite(celsius)) {
      throw new RangeError("Temperature must be a finite number.");
    }
    this.#celsius = celsius;
  }

  public celsius(): number {
    return this.#celsius;
  }
}

export class RawAdcThermometer implements TemperatureSensor {
  static readonly MIN_RAW = 0;
  static readonly MAX_RAW = 1023;

  #raw: number;

  constructor(raw: number) {
    if (!Number.isInteger(raw) || raw < 0 || raw > 1023) {
      throw new RangeError("Raw reading must be a whole number between 0 and 1023.");
    }
    this.#raw = raw;
  }

  public celsius(): number {
    // The calibration lives HERE, behind the contract — nowhere else.
    return -40 + (this.#raw / 1023) * 165;
  }
}
```

Each implementation protects its own domain (finite Celsius; whole raw
0–1023) — encapsulation inside, abstraction outside.

### Step C — The caller programs to the abstraction only

```typescript
export class WeatherDisplay {
  #sensor: TemperatureSensor;

  constructor(sensor: TemperatureSensor) {
    if (sensor == null) {
      throw new Error("A temperature sensor is required.");
    }
    this.#sensor = sensor;
  }

  public show(): string {
    const celsius = this.#sensor.celsius();
    return `Temperature: ${celsius.toFixed(1)}°C`;
  }
}
```

Swap `new RawAdcThermometer(512)` for `new DigitalThermometer(42.6)`
for a fake `{ celsius: () => 7 }` — `WeatherDisplay` cannot tell, and
its tests prove all three run through identical code. The flow is
drawn in [`diagrams/02-display-sequence.md`](./diagrams/02-display-sequence.md);
the swap shape in
[`diagrams/03-implementation-swap.md`](./diagrams/03-implementation-swap.md).

**Read the class diagram as:** "one contract (`TemperatureSensor`),
three implementations pointing into it, one caller depending only on
the contract. Arrows into the interface are implementations; the arrow
out is the promise callers consume."

```mermaid
classDiagram
    class TemperatureSensor {
        <<interface>>
        +celsius() number
    }
    class DigitalThermometer {
        +celsius() number
    }
    class RawAdcThermometer {
        +celsius() number
    }
    class WeatherDisplay {
        -sensor
        +show() String
    }
    TemperatureSensor <|.. DigitalThermometer
    TemperatureSensor <|.. RawAdcThermometer
    WeatherDisplay --> TemperatureSensor : depends on contract only
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Callers switch on sensor kind (§1) | No contract design up front | Mechanism/formula duplicated per caller; new kinds edit everything | Rejected: leaks by construction |
| **Chosen:** contract + hidden implementations | Callers stable across hardware swaps; fakes free; calibration localized | One more design step (the contract); implementations must all honor it faithfully | Chosen for this lesson |
| One concrete sensor class with a mode flag | One class to read | Flag branches inside every method; callers still meet raw values at edges | Rejected: internal switch instead of abstraction |
| Abstract base class instead of interface | Shared validation could live in base | Forces hierarchy for a one-method capability; fakes must extend | Equivalent dispatch — interface chosen because nothing is shared but the promise |

Decision rule to carry forward: **design the contract from the
caller's question, hide everything the caller should never need, and
let implementations multiply behind it.**

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `TemperatureSensor` contract: `celsius(): number`.
2. `DigitalThermometer(celsius)` — finite-validated, direct.
3. `RawAdcThermometer(raw)` — whole 0–1023 validated; linear
   calibration (−40°C at 0, 125°C at 1023) hidden inside.
4. `WeatherDisplay(sensor)` — null-guarded injection; `show()`
   formats whatever the contract returns.

Build it in small steps:

1. **Contract first.** Write the interface alone. *Pause:* what may a
   caller legitimately know after reading only this page?
2. **Easy implementation.** Digital sensor + display. Predict `show()`
   for 21.5 before running.
3. **Hidden mechanism.** Raw sensor with its conversion private.
   Predict the display output for raw 0 and raw 1023.
4. **Fake proof.** Hand the display `{ celsius: () => 7 }`. If the
   display needed edits, the abstraction leaked — find where.
5. **Edge discipline.** Boundary raws, non-integer raw, NaN digital —
   each refused by its own implementation, contract intact.

Final design: [`examples/weather-sensors/src/temperature-sensor.ts`](./examples/weather-sensors/src/temperature-sensor.ts)
plus `weather-display.ts`, tests in
[`examples/weather-sensors/tests/weather-sensors.test.ts`](./examples/weather-sensors/tests/weather-sensors.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **14 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Abstraction idea | Test(s) |
|---|---|
| Contract honored by both kinds | digital returns its Celsius; raw converts endpoints (−40°C, 125°C) and a mid-range value |
| Caller independence | identical `WeatherDisplay` code path for digital, raw, and fake sensors |
| Encapsulation inside implementations | non-finite digital and out-of-domain/non-integer raw readings rejected at construction |
| Construction guard | null sensor rejected by the display |

Edge cases deliberately covered: ADC boundaries 0/1023 accepted,
−1/1024/1.5/NaN rejected. Not tested: real hardware sampling, unit
systems beyond Celsius (a new contract question — converting at the
edge would leak; Stage 1 discusses such boundaries).

---

## 7. Design decisions and notes

- **Decision made:** one-method `TemperatureSensor` interface as the
  public contract; calibration and raw domains hidden inside
  implementations; `WeatherDisplay` depends only on the contract.
- **Alternatives rejected:** caller-side kind switch, mode-flag sensor,
  abstract-class base for a capability-only contract — reasons in §4.
- **Local note:** [001-weather-sensor-abstraction](./design-decisions/001-weather-sensor-abstraction.md)
- **Design review in one breath:** callers ask a domain question
  ("how warm?") and receive a domain answer ("Celsius"); every
  mechanism fact lives behind exactly one implementation — that is
  abstraction doing its job.

---

## 8. Common mistakes / code smells

- **Leaky contract.** Exposing `readRawAdc()` or calibration constants
  in the interface — callers now depend on mechanism; swaps break.
- **Interface = abstraction fallacy.** Adding `interface` keywords
  everywhere while contracts mirror internal fields one-to-one.
  Abstraction is caller-first simplicity, not keyword count.
- **God interface.** One fat contract forcing every implementation to
  stub nine methods it cannot honor — split by capability.
- **Caller-side conversion.** `display` converting units/ranges itself
  means the contract promised the wrong thing; move the conversion
  behind the implementation edge.
- **Premature abstraction.** A contract with exactly one possible
  implementation and no variation in sight is ceremony — YAGNI until
  a second implementation (or a test fake) earns it.
- **Implementation-shaped errors.** Exceptions whose messages/types
  require knowing the mechanism force callers to parse internals;
  contracts should promise failure behavior too.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. What may a caller legitimately know from `TemperatureSensor` alone?
   <details><summary>Answer</summary>One promise: `celsius()` returns a
   finite Celsius temperature. No raws, ranges, or formulas exist at
   this layer.</details>
2. The raw sensor's calibration formula changes. How many caller files
   change in our design — and in the §1 switch design?
   <details><summary>Answer</summary>Ours: zero (formula lives inside
   `RawAdcThermometer`). Switch design: every caller that converted.</details>
3. Encapsulation hid the cart's `#lines`; abstraction hides the ADC
   formula. What is the one-line difference?
   <details><summary>Answer</summary>Encapsulation hides *state* to
   protect invariants; abstraction hides *mechanism* behind a simple
   contract so callers need less knowledge.</details>
4. A contract adds `readRawAdc(): number` "for flexibility." What broke?
   <details><summary>Answer</summary>The abstraction leaks: callers can
   now depend on raw hardware values, and no digital-only sensor can
   honestly implement the contract.</details>
5. Small modification: a third sensor reports Fahrenheit internally.
   What changes — contract, display, or neither?
   <details><summary>Answer</summary>Neither caller-facing piece: add a
   third implementation converting internally to Celsius. Contract and
   display stay untouched — the swap payoff.</details>

Then do the exercise:
[01-book-index](./exercises/01-book-index.md) — hide search mechanism
behind a catalog contract. Its complete reference solution is always
in [`solutions/`](../../../solutions/00-oop-foundations/03-abstraction/01-book-index/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
  — stating contracts without implementations
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  realization arrows in §3
- [Glossary](../../../docs/glossary/glossary.md) — abstraction,
  encapsulation, interface
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [02-encapsulation](../02-encapsulation/README.md)
- Next lesson: [04-inheritance](../04-inheritance/README.md) — subtype
  relationships built on these contracts

## Completion check

- [ ] I can separate contract from mechanism in one sentence each.
- [ ] I can swap implementations behind an interface without caller edits.
- [ ] I can distinguish abstraction from encapsulation and from keywords.
- [ ] I ran the tests and can explain the fake-sensor proof.
- [ ] I reviewed leaky-abstraction symptoms in the lab code.
- [ ] I completed the exercise without copying the weather solution.
