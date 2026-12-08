# Lesson: OCP — Open/Closed Principle

OCP: open for extension, closed for modification — variation points,
conditional-logic smells, and earning extension seams with evidence.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 3 — Design Principles (GRASP & SOLID)
- **Topic folder:** `learning-path/03-design-principles/03-solid-ocp/`
- **Prerequisites:** [Lesson 02 — SRP](../02-solid-srp/README.md) and
  Stage 0 Lesson 05 (Polymorphism: dispatch through contracts).
- **Reference pages:**
  [SOLID quick reference](../../../reference/design-principles/solid.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- state OCP operationally: *add behavior by adding code, not by editing working code*;
- spot the conditional-logic smell (kind codes, flag trees, type-switches at centres);
- design one extension seam (contract + implementations) at an evidenced variation point;
- explain why contract *shape* decides extensibility (subtotal-only contracts freeze out BOGO);
- refuse speculative plugin machinery with the same evidence rules.

---

## 1. Problem / motivation

Promotions arrive one at a time, each announced as “just one more
simple rule”:

```typescript
export function totalWithPromotions(lines: Line[], promoCode: string): number {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);

  if (promoCode === "SAVE10") {
    return subtotal * 0.9;
  } else if (promoCode === "FLAT5") {
    return Math.max(0, subtotal - 5);
  } else if (promoCode === "BOGO") {
    // cheapest-unit-free logic inlined here...
    return subtotal - cheapestFree(lines);
  }
  return subtotal;
}
```

Quarter by quarter this centre accretes branches. Each new promotion:

- edits the one function **everyone** depends on (regression risk for
  SAVE10 when BOGO lands);
- teaches every caller a new magic string;
- cannot be tested without the whole calculator.

**Pause and predict:** promotion #4 (“students 25%”) arrives tomorrow.
Count files edited in this design — then count them in a design where
each promotion is its own class behind `discountFor(lines, running)`.

---

## 2. Concept explanation

### 2.1 OCP precisely: extend by adding, not by editing

> **Open for extension** (new behavior = new code), **closed for
> modification** (existing working code stays untouched).

“Closed” never means *never edit again* — core logic changes by design
work. It means: *variation along the anticipated axis* arrives without
opening the stable code. The measurable test is §1's edit count:

```text
new promotion kind →
  switch design:  edit centre + its tests + caller knowledge
  OCP design:     1 new class + 1 line at the assembly site
```

### 2.2 The conditional-logic smell

The centre-switch of §1 has recognizable symptoms:

- `if (kind === "…")` / `else if` chains keyed by type names, codes, or flags;
- boolean flag parameters that multiply combinations (`express`, `partner`, `weekend`…);
- `instanceof` cascades in coordinators (“if it's a Pdf…, else if Docx…”);
- every new variant forcing a tour of the same file.

Each symptom says: *behavior varies by kind, but the decision lives in
one central place that must be edited per kind.* That place is where
the seam belongs.

### 2.3 The seam recipe (contract + implementations + closed core)

1. **Find the axis:** what varies, independently? (promotion kinds)
2. **Name the contract** from the caller's question:
   “given these lines and running total, how much discount?”
3. **Implementations per kind**, each owning its rule and guards.
4. **Closed core** sequences/caps/records — it knows the contract,
   never the kinds.

Stage 0 Lesson 05 (Polymorphism) supplied the dispatch mechanics;
this lesson adds the judgment: *where* seams pay, and how wide the
contract must be (next section) for tomorrow's kinds to fit.

### 2.4 Contract shape decides extensibility (the BOGO lesson)

Suppose the contract were only `discountFor(subtotal: number)`.
Percentage and fixed promotions fit forever — BOGO-free promotions
**cannot**: the cheapest unit is invisible in a subtotal. The seam
would need breaking exactly when the third kind arrived.

Our contract therefore carries **lines + running subtotal**:

```typescript
discountFor(lines: readonly PricingLine[], runningSubtotal: number): number
```

Wider than minimal — deliberately: §2.2's axis analysis showed
promotions legitimately need line detail. Contract design rule:
**include what the *variation axis* may need, exclude everything else.**
Too narrow freezes out kinds; too wide (whole basket objects, engine
internals) re-couples implementations to the core.

### 2.5 When NOT to build the seam (evidence rules)

OCP is a budget, not a mandate (Stage 1, Lesson 06):

- **One kind exists, none committed:** a switch/function is simpler
  and honest; add the seam when the second kind is *evidenced*
  (roadmap, second provider contract, repeated edit pain).
- **Variation is data, not behavior:** rate tables in config may beat
  classes — until the *shape* of variation itself changes.
- **Plugin ecosystems:** registries/discovery frameworks are seams for
  *unknown authors* — the highest speculation tier; earn it last.

OCP's failure mode is not modification; it is **speculative openness**
that makes today's simple change slower than §1's function did.

### 2.6 What OCP does not solve

- It does not choose the axis: a seam on the wrong axis (promotions
  abstracted, but tax treatment was the real variation) helps nobody.
- Closed cores still need edits for *core* changes (sequencing rules,
  capping policy) — that's design evolution, not OCP failure.
- Dispatch indirection costs traceability; small closed sets of kinds
  may honestly stay switches (§2.5's budget).

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/pricing-engine/`](./examples/pricing-engine/README.md).

### Step A — The contract, wide enough for the axis

```typescript
export interface Promotion {
  name(): string;
  discountFor(lines: readonly PricingLine[], runningSubtotal: number): number;
}

export class PercentagePromotion implements Promotion {
  constructor(percent: number) { /* validated 0..100 */ }

  public discountFor(_lines: readonly PricingLine[], runningSubtotal: number): number {
    return runningSubtotal * (this.#percent / 100);
  }
}
```

### Step B — Kinds that need the detail only the wide contract allows

```typescript
export class BuyOneGetOneFreePromotion implements Promotion {
  public discountFor(lines: readonly PricingLine[], _runningSubtotal: number): number {
    const unitPrices: number[] = [];
    for (const line of lines) {
      for (let i = 0; i < line.quantity; i += 1) {
        unitPrices.push(line.unitPrice);
      }
    }
    unitPrices.sort((a, b) => a - b);
    const freeUnits = Math.floor(unitPrices.length / 2);
    return unitPrices.slice(0, freeUnits).reduce((sum, p) => sum + p, 0);
  }
}
```

Try expressing that from `subtotal` alone — impossible. Contract width
*is* extensibility width (§2.4).

### Step C — The closed core: validate, sequence, cap

```typescript
export class PricingEngine {
  #promotions: Promotion[];

  constructor(promotions: Promotion[] = []) {
    // null entries rejected; list copied
  }

  public price(lines: readonly PricingLine[]): PriceBreakdown {
    const validated = PricingEngine.validateLines(lines);
    let running = validated.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    const subtotal = running;
    const discounts: AppliedDiscount[] = [];

    for (const promotion of this.#promotions) {
      const amount = Math.min(
        Math.max(promotion.discountFor(validated, running), 0),
        running,
      );
      if (amount > 0) {
        discounts.push({ promotion: promotion.name(), amount });
        running -= amount;
      }
    }

    return { subtotal, discounts, total: running };
  }
}
```

The engine defends the invariant (total never negative, zero discounts
omitted) *once*, for every present and future kind. Adding the fourth
promotion kind in tests is an object literal — engine untouched.

**Read the class diagram as:** "one seam (`Promotion`), implementations
hanging off it, one closed coordinator whose arrows never name a kind.
New arrows arrive from new boxes; the centre box is edit-free."
Flow and ripple pictures are in [`diagrams/`](./diagrams/README.md).

```mermaid
classDiagram
    class PricingEngine {
        -promotions
        +price(lines) PriceBreakdown
    }
    class Promotion {
        <<interface>>
        +name() String
        +discountFor(lines, runningSubtotal) number
    }
    class PercentagePromotion {
        +discountFor(lines, running) number
    }
    class FixedAmountPromotion {
        +discountFor(lines, running) number
    }
    class BuyOneGetOneFreePromotion {
        +discountFor(lines, running) number
    }
    class PriceBreakdown {
        <<interface>>
        +subtotal number
        +discounts AppliedDiscount[]
        +total number
    }
    PricingEngine --> Promotion : applies in order
    PricingEngine --> PriceBreakdown : returns
    Promotion <|.. PercentagePromotion
    Promotion <|.. FixedAmountPromotion
    Promotion <|.. BuyOneGetOneFreePromotion
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Central kind-switch (§1) | Simplest for the first promotion | Every kind edits the centre + caller knowledge; regression radius grows per kind | Right for one fixed kind; rejected once kinds multiply |
| **Chosen:** contract + implementations + closed engine | New kinds by addition; engine defensively caps/orders once; fakes prove openness | Contract design up front; tested width decisions | Chosen — variation axis is evidenced |
| Config/data-driven promotions | Rates/codes editable without code | Variation *shape* frozen in schema; new mechanics still need code; compiler loses its say | Right when variation truly is data-only churn |
| Plugin discovery framework | External authors self-register | Speculative machinery; highest cost, guessed contracts | Rejected: no evidenced plugin ecosystem (YAGNI) |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `PricingLine` snapshots in; `PriceBreakdown` out.
2. `Promotion` contract wide enough for line-detail kinds (§2.4):
   `discountFor(lines, runningSubtotal)`.
3. `PercentagePromotion`, `FixedAmountPromotion` (self-capping),
   `BuyOneGetOneFreePromotion` (cheapest units free per pair).
4. `PricingEngine(promotions = [])`: validation before any promotion
   runs, sequential running-subtotal application, per-kind capping at
   `[0, running]`, zero discounts omitted from the breakdown.

Build it in small steps:

1. **Switch first.** Write §1's `if`-chain for SAVE10/FLAT5.
   Simulate BOGO arriving: count edits and wince.
2. **Extract the seam.** Contract + the two easy kinds; engine =
   former centre minus branches. Predict totals for stacked promos.
3. **Stress the contract.** Add BOGO — discover why subtotal-only
   would have failed; widen *before* implementing it.
4. **Greedy fake.** A promotion returning 9999: predict the breakdown
   (capped, second promo sees running 0, omitted). Assert it.
5. **Openness proof.** Literal-object promotion in tests; engine diff
   must be empty.

Final design: [`examples/pricing-engine/src/pricing-engine.ts`](./examples/pricing-engine/src/pricing-engine.ts)
(plus `promotion.ts`, `buy-one-get-one-promotion.ts`) with tests in
[`examples/pricing-engine/tests/pricing-engine.test.ts`](./examples/pricing-engine/tests/pricing-engine.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **11 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| OCP claim | Test(s) |
|---|---|
| Kinds vary behind one contract | percentage, fixed (capped), BOGO cheapest-free — each alone and stacked |
| Closed core sequencing | promotions apply to the *running* subtotal in order; breakdown records each applied discount |
| Defensive capping | greedy fake (9999) capped at running; downstream promo sees 0 and is omitted |
| Openness proof | literal fake promotion joins with zero engine edits; validation precedes all promotions (empty call log) |
| Zero-discount honesty | 0% promotion omitted from breakdown; empty promotion list = plain subtotal |
| Boundary guards | invalid lines refused pre-delegation; null promotion entries rejected; caller list copied |

Edge cases deliberately covered: odd unit counts in BOGO (floor pairs),
exact subtotal exhaustion. Not tested: promotion *interaction policies*
(exclusivity groups) — a second axis that would redesign the contract
deliberately, per §2.6.

---

## 7. Design decisions and notes

- **Decision made:** one `Promotion` seam wide enough for line-detail
  kinds; engine closed for kind changes (validate → apply in order →
  cap → omit zeros); implementations own their guards/rates.
- **Alternatives rejected:** centre switch, data-only promotion tables,
  plugin framework — reasons in §4.
- **Local note:** [001-pricing-ocp-seam](./design-decisions/001-pricing-ocp-seam.md)
- **Design review in one breath:** simulate next quarter's promotion on
  paper. If the edit list is “one new class + one assembly line”, OCP
  is satisfied; if it lists the engine, the seam was drawn too narrow.

---

## 8. Common mistakes / code smells

- **Switch growing by accretion.** “Just one more `else if`” per kind —
  the centre becomes the most-edited, most-feared file in the system.
- **Flag-parameter combinatorics.** `express`, `partner`, `student`,
  `weekend` booleans whose interactions nobody can enumerate.
- **Too-narrow contract.** `discountFor(subtotal)` freezing out BOGO
  (§2.4) — extensibility lost at the signature, discovered at deadline.
- **Too-wide contract.** Whole basket/order objects passed “just in
  case” — implementations couple to everything, changes ripple back.
- **Speculative plugin machinery.** Registries/factories/config schemas
  for kinds nobody has committed to (§2.5 evidence rules).
- **OCP absolutism.** Refusing ever to edit the core — core rules
  (capping, sequencing) *should* evolve by design work when they change;
  closed means closed *to the variation axis*, not frozen forever.
- **Kind knowledge at call sites.** Callers passing kind strings that
  the centre interprets — the switch moved, not removed.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. Promotion #4 (“students 25%”) arrives. Edit list: switch design vs.
   lab design?
   <details><summary>Answer</summary>Switch: edit calculator branch +
   tests + caller knowledge of the new code. Lab: add one class +
   pass it at assembly; engine and existing tests untouched.</details>
2. Why does `discountFor` receive `lines`, not just `subtotal`?
   <details><summary>Answer</summary>BOGO needs unit prices/quantities —
   invisible in a subtotal. Contract width decides which future kinds
   fit without breaking the seam (§2.4).</details>
3. The engine caps every discount at the running subtotal. Which OCP
   virtue does that protect, and where else could it live?
   <details><summary>Answer</summary>The closed core guarantees the
   invariant once for all kinds (present/future). Policies could
   self-cap (Fixed does), but engine capping also tames greedy fakes —
   defense at the seam.</details>
4. A teammate proposes a config-file promotion engine “for flexibility”
   with one promotion today. Argue both sides in one breath each.
   <details><summary>Answer</summary>For: rates-as-data if churn is
   data-only. Against: no evidenced external authors; schema freezes
   the variation shape and guesses the contract wrong (§2.5).</details>
5. Small modification: promotions become *exclusive* (only the single
   best applies). Seam survives or redesign?
   <details><summary>Answer</summary>Redesign the *selection* policy in
   the core (evaluate all, pick max — engine change, kinds untouched).
   Kinds still plug in; the sequencing rule is core evolution (§2.6).</details>

Then do the exercise:
[01-report-exporters](./exercises/01-report-exporters.md) — formats as
the variation axis. Its complete reference solution is always in
[`solutions/`](../../../solutions/03-design-principles/03-solid-ocp/01-report-exporters/README.md).

---

## 10. Further reading and references

- [SOLID quick reference](../../../reference/design-principles/solid.md)
  — OCP beside its four siblings (each its own lesson now)
- [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
  — stating the seam contract
- [Glossary](../../../docs/glossary/glossary.md) — OCP row
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and simplicity rules
- Previous lesson: [02-solid-srp](../02-solid-srp/README.md)
- Next lesson: [04-solid-lsp](../04-solid-lsp/README.md) — the contract
  promises that make extension safe

## Completion check

- [ ] I can state OCP as an edit-count test.
- [ ] I can spot conditional-logic smells at centres.
- [ ] I can design a contract wide enough for evidenced future kinds.
- [ ] I ran the tests and can explain the greedy-cap proof.
- [ ] I reviewed speculative-seam risks (§2.5 evidence rules).
- [ ] I completed the exercise without copying the pricing solution.
