# Lesson: Design for Change

Design for change: variation points, stable vs. variable behavior,
extensibility, simplicity, premature abstraction, and overengineering.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 1 — Object-Oriented Design Fundamentals
- **Topic folder:** `learning-path/01-object-oriented-design/06-design-for-change/`
- **Prerequisites:** Stage 1 Lessons 01–05 reading order — especially
  [Lesson 03 — Cohesion and Coupling](../03-cohesion-and-coupling/README.md)
  (change propagation, measured) and
  [Lesson 05 — Object Collaboration](../05-object-collaboration/README.md).
- **Reference pages:**
  [GRASP](../../../reference/design-principles/grasp.md) (Protected
  Variations preview),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- predict *where* change will land (variation points) from requirements
  language, without speculating wildly;
- keep a stable core and protect it with small contracts at volatile edges;
- extend behavior by adding implementations instead of editing coordinators;
- refuse premature abstraction with the same confidence you add earned abstraction;
- use change requests as design tests: simulate tomorrow, count edits today.

---

## 1. Problem / motivation

Shipping quotes, first version — one honest calculator:

```typescript
export function quoteShipping(weightKg: number, distanceKm: number, express: boolean): number {
  const base = express ? 8 : 5;
  const perKg = express ? 1.5 : 1;
  const perKm = express ? 0.08 : 0.05;
  return (base + perKg * weightKg + perKm * distanceKm) * (express ? 1.8 : 1);
}
```

Today it is correct. Now the roadmap of real life arrives, one change
request at a time:

1. **“Fuel surcharge +12% from Monday.”** Edit the return line — easy, once.
2. **“Add overnight delivery.”** New flag, new nested ternaries…
3. **“A partner carrier must quote alongside ours.”** Their pricing is a
   mode the flags cannot express; every caller grows `if (carrier === ...)`
   branches.
4. **“Rates differ by weekend.”** Flags multiply again.

Each request is small; the *structure* makes them compound. Every new
variation edits the same function, and every caller passes flags it must
understand. The design question of this lesson:

> **Where will change land — and can we build a landing pad there
> before it arrives, without building landing pads everywhere?**

**Pause and predict:** request 3 (partner carrier) — in the flag design,
which files change? In a design where each carrier is a policy object
behind one contract?

---

## 2. Concept explanation

### 2.1 Stable core, volatile edges

Requirements are not equally stable. Split them before designing:

- **Stable core:** behavior expressing the domain's durable truth —
  “a parcel has weight and distance”, “quotes are validated before
  pricing”, “cheapest-first ordering”. Changes rarely, and when they do,
  they are *the design changing*, not a parameter tweak.
- **Volatile edges:** rates, surcharges, carriers, formats, laws,
  providers, hardware — things the outside world dictates and revises
  without asking your architecture.

Design goal: **protect the core from the edges.** Edge change should
arrive as new/changed implementations behind a contract; the core
(validates, sequences, sorts) should not know edges exist.

### 2.2 Variation points: seams where change is expected

A **variation point** is a designed place where behavior can vary:
here, `ShippingRatePolicy` — one small contract, many implementations.
Signals that a variation point is *earned* (not speculative):

- the requirement text says or implies plurality (“rates may change”,
  “providers differ”, “formats include…”);
- a second concrete variant already exists or is committed on the roadmap;
- the axis of variation is *independent* of neighboring axes
  (carrier choice ≠ validation rules — Lesson 05/06 separation).

GRASP names the general move **Protected Variations**: identify likely
change, place a stable boundary around it. This lesson is that idea with
its budget rules (§2.5).

### 2.3 Extending without editing (open/closed flavor)

With the variation point in place, adding a carrier is:

```text
new class PigeonExpressPolicy implements ShippingRatePolicy
new QuoteService([standard, express, pigeonExpress])  ← assembly site only
```

`QuoteService` is **closed for modification** (its validation/sorting
logic is finished) and **open for extension** (new policies plug in).
The lab tests prove it with a literal fake policy — zero edits to the
service, existing tests unbroken. That is the measurable definition of
“designed for change” here: *count the edited files per change request.*

### 2.4 Simplicity first: design for the change you have

The counterweight lesson, equally binding:

- **Start with the simplest design satisfying current requirements.**
  Version 1's function was *correct* for two fixed options.
- **Add the seam when change pressure is evidenced** — a second
  variant, a committed roadmap item, a provider contract — not when
  it is merely imaginable. (A rough “rule of three” from practice:
  first use concrete, second use tolerable duplication, third use
  earns the abstraction — a heuristic, not a law.)
- **Every interface is a maintenance promise**: someone must keep
  implementations honest forever. Earn it.

Design-for-change is therefore a *budgeting* discipline: spend
abstraction where volatility is proven, keep the rest brutally simple.

### 2.5 Premature abstraction and overengineering

**Premature abstraction** is a variation point built for a change that
never comes: plugin registries, config-driven rate tables, a
`CarrierFactoryProviderManager` for one carrier. Costs:

- indirection every reader must trace;
- contracts frozen around guesses (the *wrong* seam is worse than none —
  you must now refactor the abstraction itself to change);
- test surface multiplied by imagined variants.

**Overengineering** is the same disease at system scale: layers,
patterns, and frameworks added “just in case”. Symptoms are identical:
more files changing per real request than the §1 function did. If a
design-for-change mechanism makes *today's* change slower, it failed.

### 2.6 Change requests as design tests

Use tomorrow's hypotheticals as experiments, not horoscopes:

1. Write the change request in one sentence (“partner carrier quotes
   alongside ours”).
2. Simulate it against the current design on paper: list edited files.
3. If edits = {one new class + assembly}, the seam is right.
4. If edits = {core logic, three callers, five branches}, a variation
   point is missing *there* — add exactly that one (§2.2 signals).

Requirements that survive this test are designed; the rest is hope.

### 2.7 What design-for-change does not solve

- It cannot predict genuinely novel axes (a *streaming* quote model
  breaks any per-parcel contract) — then the seam moves, by design work,
  not by having abstracted harder earlier.
- It does not replace simplicity: the best variation point is the
  *smallest* contract covering the evidenced variation (§2.4).
- Extensibility is not free at runtime: dispatch/indirection costs
  (traceability, allocation) are real where performance is tight.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/shipping-quotes/`](./examples/shipping-quotes/README.md).
§1's function, restructured around one variation point.

### Step A — The variation point: one small contract

```typescript
export interface ShippingRatePolicy {
  optionName(): string;
  priceFor(weightKg: number, distanceKm: number): number;
}
```

Everything volatile (rates, carriers, formulas) will live behind
these two methods. Everything stable (validation, sorting) will not
mention them by name.

### Step B — Implementations: volatility, encapsulated

```typescript
export class StandardShippingPolicy implements ShippingRatePolicy {
  #baseFee: number;
  #perKg: number;
  #perKm: number;

  constructor(baseFee = 5, perKg = 1, perKm = 0.05) {
    // validated finite >= 0 rates
  }

  public optionName(): string { return "standard"; }

  public priceFor(weightKg: number, distanceKm: number): number {
    return this.#baseFee + this.#perKg * weightKg + this.#perKm * distanceKm;
  }
}

export class ExpressShippingPolicy implements ShippingRatePolicy {
  // own rates + validated multiplier; priceFor applies it internally
}
```

Rate changes now have exactly one home each — and a *new carrier* is a
new class like the pigeon fake in the tests, not a flag.

### Step C — The stable core: validate, ask, sort

```typescript
export class QuoteService {
  #policies: ShippingRatePolicy[];

  constructor(policies: ShippingRatePolicy[]) {
    if (policies == null || policies.length === 0) {
      throw new Error("At least one shipping rate policy is required.");
    }
    if (policies.some((policy) => policy == null)) {
      throw new Error("Shipping rate policies must not be null.");
    }
    this.#policies = [...policies]; // copy: caller mutation cannot reach in
  }

  public quote(weightKg: number, distanceKm: number): readonly ShipmentQuote[] {
    if (!Number.isFinite(weightKg) || weightKg <= 0) {
      throw new RangeError("Parcel weight must be a finite number > 0.");
    }
    if (!Number.isFinite(distanceKm) || distanceKm < 0) {
      throw new RangeError("Distance must be a finite number >= 0.");
    }

    return this.#policies
      .map((policy) => ({
        option: policy.optionName(),
        price: policy.priceFor(weightKg, distanceKm),
      }))
      .sort((a, b) => a.price - b.price);
  }

  public cheapestQuote(weightKg: number, distanceKm: number): ShipmentQuote {
    return this.quote(weightKg, distanceKm)[0]!;
  }
}
```

**Read the class diagram as:** "`QuoteService` is the stable core.
Arrows point *inward* from volatile implementations to one small
contract; the core depends only on the contract. New variation arrives
as new arrows, never as edits to the core box." The quoting flow and
stability map are drawn in [`diagrams/`](./diagrams/README.md).

```mermaid
classDiagram
    class ShippingRatePolicy {
        <<interface>>
        +optionName() String
        +priceFor(weightKg, distanceKm) number
    }
    class StandardShippingPolicy {
        +priceFor(weightKg, distanceKm) number
    }
    class ExpressShippingPolicy {
        +priceFor(weightKg, distanceKm) number
    }
    class QuoteService {
        -policies
        +quote(weightKg, distanceKm) ShipmentQuote[]
        +cheapestQuote(weightKg, distanceKm) ShipmentQuote
    }
    class ShipmentQuote {
        <<interface>>
        +option String
        +price number
    }
    ShippingRatePolicy <|.. StandardShippingPolicy
    ShippingRatePolicy <|.. ExpressShippingPolicy
    QuoteService --> ShippingRatePolicy : depends on contract only
    QuoteService --> ShipmentQuote : returns
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Flag function (§1) | Simplest today; one place to read | Every variation edits the center; callers pass flags they must understand; partner carriers don't fit | Right for a demo with two fixed options; wrong once carriers multiply |
| **Chosen:** policy contract + stable coordinator | New carriers/rates = new implementations; service closed for modification; fakes prove openness | Contract design up front; dispatch indirection | Chosen — volatility here is documented, not imagined |
| Config-table pricing (rates in a data file/DB) | Rates editable without code | The *shape* of variation is now frozen in a schema; new carrier kinds still need code; debugging data-as-code | Legitimate when rates truly are data-only churn — a later-stage boundary decision |
| Plugin framework (“carrier SDK”) | Third parties self-register | Speculative machinery for an unproven ecosystem; highest overengineering risk | Rejected: no evidence of external plugin authors (YAGNI) |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `ShippingRatePolicy` contract (`optionName`, `priceFor`).
2. `StandardShippingPolicy` and `ExpressShippingPolicy` with validated
   rates/multiplier and their own formulas.
3. `QuoteService(policies)`: non-empty/null-free defensive copy;
   parcel validation *before* any policy is asked;
   `quote` sorted cheapest-first; `cheapestQuote` on top.

Build it in small steps — each step is a change request arriving:

1. **V1 honestly.** Write the §1 flag function for standard/express.
   Run the “fuel surcharge” change (multiply the return): count edits (1).
2. **Change request 2 arrives** (partner carrier): feel the flag design
   strain. Now extract the contract + two policies; rewrite the service
   as §3 Step C. Predict the pigeon-carrier edit count (target: 1 new
   class + assembly).
3. **Fake proof.** A literal policy in tests; service untouched.
4. **Validation placement.** Parcel guards in the service (stable core);
   rate guards inside policies (volatile edge, own domain).
5. **Premature-abstraction audit.** List every abstraction you built;
   for each, name the *evidenced* change it serves — or delete it.

Final design: [`examples/shipping-quotes/src/shipping-rate-policy.ts`](./examples/shipping-quotes/src/shipping-rate-policy.ts)
plus `quote-service.ts`, tests in
[`examples/shipping-quotes/tests/shipping-quotes.test.ts`](./examples/shipping-quotes/tests/shipping-quotes.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **12 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Change-readiness proof | Test(s) |
|---|---|
| Volatile pieces correct alone | standard formula (default + custom rates); express multiplier; invalid rates rejected |
| Stable core unchanged by variation | quotes sorted by price regardless of policy order; cheapest pick |
| Open/closed (the lesson's claim) | brand-new carrier policy (object literal) joins with zero service edits; recording policy proves validation precedes delegation |
| Boundary guards | weight/distance validation before any policy call; empty/null policy lists rejected; caller's array copied |

Edge cases deliberately covered: zero distance legal, zero weight
refused, sort stability independent of registration order. Not tested:
real carrier APIs (behind the same contract, by design), currency
conversion (a new *axis* — §2.6's honest limit, and a fine reflection).

---

## 7. Design decisions and notes

- **Decision made:** one variation point (`ShippingRatePolicy`) where
  volatility is evidenced (rates/carriers); stable validation/sorting
  core in `QuoteService`; no framework/config machinery beyond the
  contract.
- **Alternatives rejected:** flag function (fused axes), config-table
  pricing (variation shape frozen prematurely), plugin SDK (speculative).
- **Local note:** [001-shipping-variation-point](./design-decisions/001-shipping-variation-point.md)
- **Design review in one breath:** for each change request in §1, count
  edited files in the final design — surcharge: one policy value;
  new carrier: one new class. If a request edits the core, the seam
  was drawn in the wrong place.

---

## 8. Common mistakes / code smells

- **Speculative generality.** Interfaces, registries, and factories for
  variations nobody has asked for — the contract guesses wrong and must
  itself be refactored when reality arrives.
- **Variation point in the wrong place.** Abstracting the stable core
  (validation order) while hard-coding the volatile edge (rates in the
  coordinator) — protection inverted.
- **Flag/boolean explosion.** `express`, `isPartner`, `weekend`…
  parameters multiplying combinations the type system cannot check.
- **Config as code-hiding.** Moving branching into a data table without
  changing its shape-slams: same coupling, less compiler help.
- **Frozen wrong seam.** A contract designed around today's mechanism
  (`readRawAdc()`) forces future implementations to lie — worse than no
  contract (§2.4's caller-first rule).
- **Refactoring fear.** Refusing to extract a seam on the *second*
  evidenced variant because “the simple version works” — simplicity
  budgets are spent, not hoarded (§2.4).
- **Framework-first design.** Reaching for a plugin/DI framework before
  the variation exists — Stage 4 tools serve seams, never precede them.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. Partner carrier arrives tomorrow. Flag design vs. policy design:
   edit count each?
   <details><summary>Answer</summary>Flags: edit the calculator and
   every caller's flag plumbing. Policies: add one class + pass it at
   assembly; service and callers untouched.</details>
2. Name the stable core and the volatile edge in the lab.
   <details><summary>Answer</summary>Core: parcel validation, asking
   policies, sorting/quoting in `QuoteService`. Edge: every rate,
   carrier, and formula behind `ShippingRatePolicy`.</details>
3. A teammate proposes a config-file-driven carrier plugin system
   “for flexibility.” Which section argues back, and how?
   <details><summary>Answer</summary>§2.4–2.5: no evidenced plugin
   authors/variation shape yet; the framework freezes guesses and
   taxes every current change. Build the small contract first.</details>
4. Why is “one implementation today” *not* automatically a reason to
   skip the contract here?
   <details><summary>Answer</summary>Because a second variant is
   already roadmap-evidenced (partner carrier) and the fake-policy
   test needs the seam today. Evidence, not count, earns abstraction.</details>
5. Small modification: weekend prices double. Design answer in one
   sentence — and what would make it a *new axis* instead?
   <details><summary>Answer</summary>A policy can incorporate the
   (weekend-aware) pricing internally if `priceFor` gains the needed
   input — or a decorating policy wraps another. It becomes a new axis
   only if weekend-ness varies independently of carrier choice for
   *callers*, forcing contract change — then redesign deliberately.</details>

Then do the exercise:
[01-checkout-discounts](./exercises/01-checkout-discounts.md) — promotions
as a variation point. Its complete reference solution is always in
[`solutions/`](../../../solutions/01-object-oriented-design/06-design-for-change/01-checkout-discounts/README.md).

---

## 10. Further reading and references

- [GRASP](../../../reference/design-principles/grasp.md) — Protected
  Variations is §2.2's named pattern
- [Glossary](../../../docs/glossary/glossary.md) — cohesion, coupling,
  dependency terms from Lesson 03
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode, simplicity rules, and what counts as understanding
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  realization arrows in §3
- Previous lesson: [05-object-collaboration](../05-object-collaboration/README.md)
- Next stage: [Stage 2 — Relationships and Dependencies](../../02-relationships-and-dependencies/README.md)

## Completion check

- [ ] I can name a design's stable core and volatile edges.
- [ ] I can add a variation implementation without editing the coordinator.
- [ ] I can argue *against* an abstraction with §2.4 evidence rules.
- [ ] I ran the tests and can explain the pigeon-carrier proof.
- [ ] I simulated two change requests and counted edited files.
- [ ] I completed the exercise without copying the shipping solution.
