# Lesson: DIP — Dependency Inversion Principle

DIP: high-level policy and low-level details both depend on
abstractions — and the policy owns the contracts.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 3 — Design Principles (GRASP & SOLID)
- **Topic folder:** `learning-path/03-design-principles/06-solid-dip/`
- **Prerequisites:** [Lesson 05 — ISP](../05-solid-isp/README.md) (small
  contracts worth inverting toward) and Stage 2 Lesson 04 (Dependency
  Design: graphs, direction, surface — this lesson formalizes them).
- **Reference pages:**
  [SOLID quick reference](../../../reference/design-principles/solid.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- state DIP in both halves (policy≠details dependence; abstractions owned by policy);
- draw a dependency graph before and after inversion and count the ripple change;
- place a contract on the consumer/policy side and make details depend inward;
- recognize concrete-wired high-level code by its `new` and import smells;
- say when direct concrete dependence is honestly cheaper (no variation, no tests needing fakes).

---

## 1. Problem / motivation

Alarm policy, first version — wired straight to hardware:

```typescript
import { Siren } from "./siren";                   // concrete device
import { ManualSmokeSensor } from "./manual-smoke-sensor";

export class AlarmSystem {
  private siren = new Siren();                     // policy constructs detail
  private sensor = new ManualSmokeSensor(true);

  checkAndAlarm(): boolean {
    if (!this.sensor.smokeDetected()) return false;
    this.siren.activate();
    return true;
  }
}
```

The policy logic is three lines. Everything else is welded:

- swap siren → strobe: **edit the policy class**;
- test the policy: drag in `ManualSmokeSensor` (and whatever it drags);
- a future real sensor needs an `if (this.sensor instanceof ...)`
  or a rewrite of the policy's field type.

The policy — the stable, valuable part (“on smoke, activate”) — depends
on the *least* stable parts (hardware choices). Every detail change
ripples uphill into the policy.

**Pause and predict:** replace the siren with a strobe **and** the manual
sensor with a fake in a test. In this design, what edits where?
Then imagine arrows reversed — who depends on whom?

---

## 2. Concept explanation

### 2.1 DIP precisely: two sentences

> **1. High-level modules should not depend on low-level modules;
> both should depend on abstractions.**
>
> **2. Abstractions should not depend on details; details should
> depend on abstractions.**

Vocabulary, used carefully from here on:

- **High-level (policy):** business rules and use-case sequencing —
  *when* to alarm, *what* checkout means — relatively stable.
- **Low-level (details):** mechanisms that serve policy — hardware,
  SMTP, file formats, vendor SDKs — volatile by nature.
- **Abstraction:** the small contract both sides share
  (`SmokeSensor`, `AlarmDevice`), owned by the policy side (§2.4).

Sentence 1 forbids the §1 wiring. Sentence 2 forbids the contract from
being shaped by today's detail (an abstraction exposing siren volume
settings has details depending *on it* in the wrong way — it depends
on them conceptually).

### 2.2 The inversion, pictorially

```text
BEFORE (policy → details):
  AlarmSystem ──▶ Siren, ManualSmokeSensor
  swap hardware ⇒ edit policy

AFTER (details → contracts ← policy):
  Siren ──▶ AlarmDevice ◀── AlarmSystem ──▶ SmokeSensor ◀── ManualSmokeSensor
  swap hardware ⇒ edit/add details only; policy untouched
```

The flip is the whole principle: implementations arrow **inward** to
promises; policy arrows land on those same promises. Dependency
*graphs* from Stage 2, Lesson 04 are the reading tool; DIP is the
direction rule for drawing them.

### 2.3 Why policy must not depend on details (costs, concretely)

- **Change radius:** hardware churn edits business policy (§1).
- **Testability:** policy tests need fake details *shaped like the
  real ones* — or the real ones, with their constructors, files, and
  networks.
- **Knowledge direction:** policy authors must learn device APIs;
  device authors cannot evolve without asking policy.
- **Substitution loss:** a second siren kind needs policy surgery
  instead of an assembly change (Stage 1, Lesson 06's edit count).

### 2.4 Contracts are owned by the consumer (the subtle half)

In the lab, `SmokeSensor` and `AlarmDevice` are declared **in
`alarm-system.ts`, the policy file** — not in the device files.
That placement is the principle, not filing preference:

- The policy states exactly the surface it needs (one truthful
  boolean; one activation) — surface discipline from Stage 2.
- Details then *promise* that surface; their extra capabilities
  (siren volume, strobe patterns) stay private behind it.
- If a detail's natural interface differs, the detail adapts
  (an adapter/wrapper), never the policy.

Provider-owned contracts (`Siren`'s own interface exported by siren
code) recreate the weld with extra steps.

### 2.5 DIP vs. dependency injection (related, not synonyms)

- **DIP** is the *direction* rule (who depends on whom, who owns contracts).
- **Dependency injection** (Stage 4, next) is one *mechanism* for
  supplying implementations at assembly time.
- This lab injects by hand (`new AlarmSystem(sensor, device)`):
  DIP fully achieved, container nowhere in sight — proof the
  principle precedes the tooling.

### 2.6 When direct dependence is honestly fine

DIP is a budget, not a ban (Stage 1, Lesson 06's evidence rules):

- **One detail, no variation coming, no test doubled needed:**
  `new Siren()` inside is simpler and true.
- **Leaf utilities:** depending on a stable standard-library concrete
  (a `Map`, a hash function) is depending on something *more* stable
  than you — the direction rule is satisfied in spirit.
- **Prototypes/scripts:** wiring speed beats graph purity until the
  second change request arrives — then invert (§2.2), deliberately.

The smell is not using a concrete; it is depending on a *volatile*
concrete from *stable* code without a reason you can state.

### 2.7 What DIP does not solve

- It does not design the contracts: a policy-owned but badly-shaped
  abstraction (fat, mechanism-shaped) fails ISP/LSP tests anyway.
- Inversion does not remove dependencies — it re-aims them; broken
  contracts still ripple, just to fewer places.
- It is not “interfaces everywhere”: every seam costs wiring and
  indirection; §2.6's cases are legitimate non-applications.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/alarm-system/`](./examples/alarm-system/README.md).

### Step A — Policy owns its contracts

```typescript
export interface SmokeSensor {
  smokeDetected(): boolean;
}

export interface AlarmDevice {
  activate(): string;
}

export class AlarmSystem {
  #sensor: SmokeSensor;
  #alarmDevice: AlarmDevice;

  constructor(sensor: SmokeSensor, alarmDevice: AlarmDevice) {
    if (sensor == null) throw new Error("A smoke sensor is required.");
    if (alarmDevice == null) throw new Error("An alarm device is required.");
    this.#sensor = sensor;
    this.#alarmDevice = alarmDevice;
  }

  public checkAndAlarm(): boolean {
    if (!this.#sensor.smokeDetected()) {
      return false;
    }
    this.#alarmDevice.activate();
    return true;
  }
}
```

### Step B — Details depend inward

```typescript
import type { AlarmDevice } from "./alarm-system";

export class Siren implements AlarmDevice {
  #sounding = false;

  public get isSounding(): boolean { return this.#sounding; }

  public activate(): string {
    this.#sounding = true;
    return "SIREN sounding";
  }
}

export class ManualSmokeSensor implements SmokeSensor {
  #smokeDetected: boolean;
  constructor(initiallySmokey = false) { this.#smokeDetected = initiallySmokey; }
  public smokeDetected(): boolean { return this.#smokeDetected; }
  // setSmokeDetected for demos/tests: mechanism stays behind the contract
}
```

The import graph now reads policy ← contracts ← details: `devices.ts`
imports the policy's contract; the policy imports nothing concrete.

### Step C — Assembly is where details are chosen

```typescript
const system = new AlarmSystem(
  new ManualSmokeSensor(true),
  new Siren(), // ← the only line that knows hardware choice
);
system.checkAndAlarm(); // true; siren sounding
```

Swap `Siren` for `StrobeLight`, or both collaborators for literal
fakes in tests — `AlarmSystem` source is never opened. The flow is
drawn in [`diagrams/02-alarm-sequence.md`](./diagrams/02-alarm-sequence.md);
before/after arrows in
[`diagrams/03-inversion.md`](./diagrams/03-inversion.md).

**Read the class diagram as:** "policy arrows land on contracts;
implementation arrows point inward to the same contracts. No arrow
connects policy to hardware — that absence *is* DIP."

```mermaid
classDiagram
    class AlarmSystem {
        -sensor
        -alarmDevice
        +checkAndAlarm() boolean
    }
    class SmokeSensor {
        <<interface>>
        +smokeDetected() boolean
    }
    class AlarmDevice {
        <<interface>>
        +activate() String
    }
    class Siren {
        +activate() String
    }
    class StrobeLight {
        +activate() String
    }
    class ManualSmokeSensor {
        +smokeDetected() boolean
    }
    AlarmSystem --> SmokeSensor : depends on contract
    AlarmSystem --> AlarmDevice : depends on contract
    SmokeSensor <|.. ManualSmokeSensor
    AlarmDevice <|.. Siren
    AlarmDevice <|.. StrobeLight
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Concrete wiring in policy (§1) | Fastest first version; no contracts | Policy edits per hardware change; tests drag mechanisms; transitive surface hidden | Right for throwaway scripts; rejected for designed policy |
| **Chosen:** policy-owned contracts + injected details | Swaps/fakes free; policy closed to detail churn; surface = 2 methods | Contract design up front; assembly wiring | Chosen — hardware is evidenced-volatile |
| Provider-owned interfaces (device exports its contract) | Details define their natural API | Policy shapes itself around today's mechanism; leaky abstraction risk | Rejected: ownership direction is the principle (§2.4) |
| Global registry/locator for devices | Policy code looks dependency-free | Hidden coupling; graph lies; swaps edit the registry | Rejected: invisibility ≠ looseness |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. Policy contracts in the policy file: `SmokeSensor.smokeDetected()`,
   `AlarmDevice.activate()`.
2. Details: `Siren` (stateful, idempotent activation),
   `StrobeLight` (flash counter), `ManualSmokeSensor` (settable demo
   sensor) — each depending inward on its contract.
3. `AlarmSystem(sensor, device)`: null-guarded injection;
   `checkAndAlarm()` = sense → (only on smoke) activate → boolean.

Build it in small steps:

1. **Graph before code.** Draw §1's arrows (incl. transitive hardware),
   then redraw them inverted. Predict the strobe-swap edit count in each.
2. **Policy + contracts.** AlarmSystem against hand-written fakes first —
   if it needs concretes to compile its tests, the inversion leaked.
3. **One detail.** Siren behind the contract; smoke path end-to-end.
4. **Second detail.** Strobe joins by assembly only. Predict: zero
   policy diffs.
5. **Ownership audit.** Move each contract mentally: if `Siren` defined
   `AlarmDevice`, what breaks when strobe arrives with volume settings?

Final design: [`examples/alarm-system/src/alarm-system.ts`](./examples/alarm-system/src/alarm-system.ts)
(plus `devices.ts`, `manual-smoke-sensor.ts`) with tests in
[`examples/alarm-system/tests/alarm-system.test.ts`](./examples/alarm-system/tests/alarm-system.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **9 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| DIP claim | Test(s) |
|---|---|
| Policy sequenced by contracts only | recording fakes prove sense → activate order; no-smoke path never activates |
| Details swap freely | siren and strobe drive the same unmodified policy instance shape |
| Fail-fast at assembly | null sensor/device rejected before any check |
| Detail honesty | siren idempotent activation + sounding state; strobe flash counting; manual sensor toggling |
| Contract-only construction | fakes (object literals) satisfy policy with no class inheritance |

Edge cases deliberately covered: repeated activation semantics per
device (idempotent siren vs. counting strobe — details may differ
*behind* the contract), smoke=false silence. Not tested: real hardware,
async sensing (contract redesign territory, Stage 10).

---

## 7. Design decisions and notes

- **Decision made:** policy (`AlarmSystem`) owns both contracts;
  details implement them inward; assembly (tests/demos) injects
  concretes; policy logic is sense→activate fail-fast only.
- **Alternatives rejected:** concrete wiring, provider-owned contracts,
  locator hiding — reasons in §4.
- **Local note:** [001-alarm-dip-graph](./design-decisions/001-alarm-dip-graph.md)
- **Design review in one breath:** trace every import arrow in the lab.
  Any arrow from policy to concrete is DIP debt — either invert it or
  write down the §2.6 reason it is allowed to stay.

---

## 8. Common mistakes / code smells

- **Concrete `new` inside policy.** `new Siren()` in the system class
  welds policy to hardware; assembly belongs at the edges (§2.2).
- **Provider-owned contracts.** Interfaces exported by detail modules
  shaped around their mechanisms — inversion in name only (§2.4).
- **Fat detail-shaped abstractions.** Contracts mirroring a vendor
  SDK's whole surface — surface explosion (Stage 2, Lesson 04).
- **Locator/global hides.** Dependencies vanish from the graph but not
  from reality; swaps edit the registry, tests fight globals.
- **Inversion theater.** Interfaces per class with one implementation
  forever and no test/fake benefit — ceremony DIP (§2.6 budgets).
- **Policy reaching around.** Policy calling detail-only methods via
  downcasts (`as Siren`) — the arrow quietly reappears.
- **Cycle by convenience.** Details calling back into policy mid-work —
  direction violated (§2.2); extract a lower contract instead.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. State DIP's two sentences in your own words.
   <details><summary>Answer</summary>High-level policy must not depend
   on low-level details — both depend on abstractions. And those
   abstractions are owned by the policy side; details depend on them.</details>
2. Swap the siren for a strobe: files edited in §1 design vs. lab design?
   <details><summary>Answer</summary>§1: policy class (+ any test wiring).
   Lab: assembly only (pass a StrobeLight) — policy untouched.</details>
3. Why is `SmokeSensor` declared in `alarm-system.ts` rather than
   `devices.ts`?
   <details><summary>Answer</summary>Ownership: the policy states the
   surface it needs; devices conform inward. Provider-owned contracts
   shape policy around today's mechanism (§2.4).</details>
4. A teammate adds a global `DeviceRegistry` so the policy "depends on nothing".
   Diagnose with §2.6/graph language.
   <details><summary>Answer</summary>Hidden coupling: arrows still exist
   (now to a global), worse — invisible in the graph and in constructors.
   Visible injection is looser in practice.</details>
5. Small modification: alarms must also *log* activations. DIP answer?
   <details><summary>Answer</summary>A new contract (e.g. `AlarmLogger`)
   owned by policy, injected into the system, implemented by a logging
   detail — policy sequence gains one step, details stay replaceable.</details>

Then do the exercise:
[01-secure-door](./exercises/01-secure-door.md) — invert a door policy
against key/biometric details. Its complete reference solution is
always in
[`solutions/`](../../../solutions/03-design-principles/06-solid-dip/01-secure-door/README.md).

---

## 10. Further reading and references

- [SOLID quick reference](../../../reference/design-principles/solid.md)
  — DIP checks beside its four siblings (now each its own lesson)
- [Glossary](../../../docs/glossary/glossary.md) — DIP row
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [05-solid-isp](../05-solid-isp/README.md)
- Next lesson: [07-additional-principles](../07-additional-principles/README.md)

## Completion check

- [ ] I can state both DIP sentences and point at each in the lab graph.
- [ ] I can invert a concrete dependency into a policy-owned contract.
- [ ] I can name when direct concrete dependence is the honest choice.
- [ ] I ran the tests and can explain the fake-swap sequence proof.
- [ ] I reviewed locator/global hiding smells.
- [ ] I completed the exercise without copying the alarm solution.
