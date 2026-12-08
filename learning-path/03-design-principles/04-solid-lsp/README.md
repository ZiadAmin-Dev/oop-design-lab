# Lesson: LSP — Liskov Substitution Principle

LSP: behavioral contracts, preconditions, postconditions, invariants,
history — subtypes must be substitutable everywhere the base is expected.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 3 — Design Principles (GRASP & SOLID)
- **Topic folder:** `learning-path/03-design-principles/04-solid-lsp/`
- **Prerequisites:** [Lesson 03 — OCP](../03-solid-ocp/README.md) (extension
  seams) and Stage 0 Lesson 04 (Inheritance mechanics).
- **Reference pages:**
  [SOLID quick reference](../../../reference/design-principles/solid.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- state LSP as four checkable promises, not “subtypes should behave”;
- judge a candidate subtype by running the four gates before inheriting;
- explain the mutable Square/Rectangle trap and the immutable fix;
- write contract tests that loop every subtype through base references;
- redesign a violating hierarchy (narrow the base promise, widen the
  type honestly, or compose) instead of forcing the subtype in.

---

## 1. Problem / motivation

A drawing library models rectangles with independent width/height
setters — clients rely on being able to set either, in any order:

```typescript
class MutableRectangle {
  width = 0;
  height = 0;
  setWidth(w: number) { this.width = w; }
  setHeight(h: number) { this.height = h; }
  area() { return this.width * this.height; }
}

class MutableSquare extends MutableRectangle {
  // "A square IS a rectangle..." — so inherit the setters:
  override setWidth(w: number) { this.width = w; this.height = w; }
  override setHeight(h: number) { this.height = h; this.width = h; }
}
```

Generic client code, perfectly legal for rectangles:

```typescript
function stretch(r: MutableRectangle) {
  r.setWidth(5);
  r.setHeight(4);
  return r.area(); // rectangle contract: 20. Square gives 16.
}
```

The compiler accepts `stretch(new MutableSquare())`. The math is
wrong. Nothing about signatures lied — widths and heights are still
numbers — yet every client written against the rectangle contract is
silently betrayed. **That betrayal is the Liskov Substitution
Principle's subject: subtype *behavior*, not subtype *shape*.**

**Pause and predict:** which of the four promises in §2.2 does
`MutableSquare` break — and could a `throws` on `setWidth` instead
of syncing fix it? (Spoiler: no — refusal of base-legal calls breaks
a different promise.)

---

## 2. Concept explanation

### 2.1 LSP precisely: substitutable everywhere, behaviorally

> **Objects of a subtype must be usable wherever the base type is
> expected, without breaking client expectations.**

“Usable” is behavioral: clients written against the base's *promises*
(preconditions they may assume, postconditions they may rely on,
invariants, legal call sequences) must survive substitution. TypeScript
checks signatures; LSP checks promises signatures cannot express.

### 2.2 The four promises (the checklist)

Adapted from Liskov & Wing's behavioral subtyping, as four gates every
candidate subtype must pass (drawn in
[`diagrams/03-lsp-checklist.md`](./diagrams/03-lsp-checklist.md)):

| Gate | Rule | Lab instance |
|---|---|---|
| **Preconditions** may only *weaken* | Subtype accepts at least every input the base accepts | All shapes refuse the same invalid dimensions (shared guard) |
| **Postconditions** may only *strengthen* | Subtype delivers at least what the base promises | `area()`/`perimeter()` always finite `>= 0` |
| **Invariants** preserved | Statements true via the base stay true via the subtype | Immutability: no call sequence can break width/height facts |
| **History** respected | Legal base sequences stay legal & sane via subtype | Queries repeat identically; resizes return new objects |

Fail any gate ⇒ the inheritance claim is false, however similar the
fields look. Redesign options are §2.4.

### 2.3 The Square/Rectangle trap, dissected

Mutable version (§1), gate by gate:

- **Invariants:** rectangle clients may assume `setWidth` leaves height
  untouched. Square overrides break it ⇒ invariant + history failure.
- **Postconditions:** after `setWidth(5); setHeight(4)`, rectangle
  promises area 20; square delivers 16 ⇒ weakened postcondition.
- The common “fix” — square's setters *throw* — swaps the violation:
  now base-legal calls are refused ⇒ **precondition strengthened**.
  Both directions lose; the modeling itself is wrong.

**The lab's fix — immutability + honest widening:** dimensions fixed at
birth; `withWidth` *returns a new* `RectangleShape` (for a square,
honestly a rectangle, not a square). No setter sequences exist to break,
originals never mutate, and every base-legal observation stays true.
Same inheritance shape, lawful behavior — because the *contract* changed
from mutable cells to immutable values.

### 2.4 When a subtype fails: three honest redesigns

1. **Narrow the base promise** so the subtype can keep it
   (the exercise's Birds: base promises honest `move()` + truthful
   `canFly()`, never flight itself — penguins pass).
2. **Widen honestly on transition** (lab: square resizes return
   `RectangleShape`, type tells the truth after the change).
3. **Don't inherit:** siblings behind a common interface
   (`Shape`), or compose the varying part (Stage 0, Lesson 06) —
   resemblance is not subtyping.

What you may not do: ship the violation and let clients discover it.

### 2.5 Contract tests: LSP made executable

The lab's loops are the method:

```typescript
const shapes: Shape[] = [new RectangleShape(4, 5), new SquareShape(4), new CircleShape(2)];
for (const shape of shapes) {
  expect(Number.isFinite(shape.area())).toBe(true);
  expect(shape.area()).toBe(shape.area()); // history: queries don't drift
  // ...postconditions/invariants per shape-kind
}
```

Run the *same assertions* against every subtype through base
references. A future subtype failing the loop fails before any client
does. This is LSP's regression suite, and it is cheap to write.

### 2.6 LSP in TypeScript specifics

- Signature compatibility (`override` checks) is necessary, never
  sufficient — §1's trap compiles perfectly.
- **Return-type covariance is your friend**: a subtype returning a
  *narrower* type (SquareShape's `withWidth` returns RectangleShape —
  wider, honest) must be reasoned, not assumed.
- **Mutable properties are variance hazards**: mutable fields/via
  setters let base-legal writes violate subtype invariants (§2.3);
  `#private` + getters + return-new values remove the hazard class.
- Exceptions are postconditions: a subtype throwing where the base
  promised success has weakened the contract, types or not.

### 2.7 What LSP does not solve

- It does not design the base contract: gates check promises, wisdom
  chooses them (§2.4.1 is design, not compliance).
- Passing LSP does not mean the hierarchy is *needed* — one subtype
  with no variation pressure may still be ceremony (Stage 1, Lesson 06).
- It says nothing about performance/costs of dispatch — irrelevant here,
  decisive elsewhere (Stage 10).

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/shapes/`](./examples/shapes/README.md) — §1's trap, rebuilt
lawfully with immutability.

### Step A — The base contract (promises in comments, enforced in tests)

```typescript
export abstract class Shape {
  public abstract area(): number;
  public abstract perimeter(): number;

  public describe(): string {
    return `${this.constructor.name}: area=${this.area().toFixed(2)}, perimeter=${this.perimeter().toFixed(2)}`;
  }

  protected static requirePositiveDimension(value: number, label: string): void {
    if (!Number.isFinite(value) || value <= 0) {
      throw new RangeError(`${label} must be a finite number > 0.`);
    }
  }
}
```

### Step B — Rectangle: immutable, resize-by-return

```typescript
export class RectangleShape extends Shape {
  #width: number;
  #height: number;

  constructor(width: number, height: number) {
    Shape.requirePositiveDimension(width, "Width");
    Shape.requirePositiveDimension(height, "Height");
    super();
    this.#width = width;
    this.#height = height;
  }

  public withWidth(width: number): RectangleShape {
    return new RectangleShape(width, this.#height);
  }
  // withHeight symmetric; area/perimeter pure queries
}
```

### Step C — Square: lawful subtype via honest widening

```typescript
export class SquareShape extends RectangleShape {
  constructor(side: number) {
    super(side, side);
  }

  public override withWidth(width: number): RectangleShape {
    // Squareness may no longer hold: return the honest wider type.
    return new RectangleShape(width, this.height);
  }
}
```

### Step D — Consumers trust the base promise

```typescript
const shapes: Shape[] = [
  new RectangleShape(4, 5),
  new SquareShape(4),
  new CircleShape(2),
];

for (const shape of shapes) {
  shape.area(); // finite, >= 0, repeatable — for every kind, by contract
}
```

**Read the class diagram as:** "one promise (`Shape`), three lawful
honorees. `SquareShape`'s override *widens* its return type to the
truth — the diagram would be lying if `withWidth` still promised a
square after widening." The dispatch flow is in
[`diagrams/02-canvas-sequence.md`](./diagrams/02-canvas-sequence.md);
the four-gate check in
[`diagrams/03-lsp-checklist.md`](./diagrams/03-lsp-checklist.md).

```mermaid
classDiagram
    class Shape {
        <<abstract>>
        +area() number
        +perimeter() number
        +describe() String
    }
    class RectangleShape {
        -width
        -height
        +area() number
        +perimeter() number
        +withWidth(w) RectangleShape
        +withHeight(h) RectangleShape
    }
    class SquareShape {
        +withWidth(w) RectangleShape
        +withHeight(h) RectangleShape
    }
    class CircleShape {
        -radius
        +area() number
        +perimeter() number
        +withRadius(r) CircleShape
    }
    class Canvas {
        -shapes
        +totalArea() number
        +largestShape() Shape
    }
    Shape <|-- RectangleShape
    RectangleShape <|-- SquareShape
    Shape <|-- CircleShape
    Canvas --> Shape : depends on contract
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Mutable Square extends Rectangle (§1) | Familiar setters; one hierarchy | Violates invariants/history; clients get wrong areas silently | Rejected: the trap itself |
| **Chosen:** immutable shapes + honest widening | Every base promise survives substitution; resizes are explicit new values | Allocation per resize; no in-place mutation style | Chosen for this lesson |
| Square and Rectangle as siblings under `Shape` only | No risky inheritance between them | Loses genuine rectangle-ness of squares; duplicate dimension plumbing | Honest fallback when mutation is required — §2.4.3 |
| Square as composed `RectangleShape` field | No setter entanglement at all | Extra wrapper API; `is-a rectangle` queries need delegation care | Viable when mutability is truly required |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `Shape` abstract contract: `area()`, `perimeter()`, template
   `describe()`; shared positive-dimension guard.
2. `RectangleShape(width, height)`: immutable `#` fields, pure queries,
   `withWidth`/`withHeight` returning new rectangles.
3. `SquareShape(side)`: extends rectangle; resizes widen honestly to
   `RectangleShape`.
4. `CircleShape(radius)`: independent subtype, immutable, `withRadius`.
5. `Canvas`: mixed-shape totals/largest through `Shape` references only.

Build it in small steps:

1. **Contract loop first.** Write §2.5's assertions looping base
   references before implementing kinds — the gates become tests.
2. **Rectangle.** Immutability + resize-by-return; assert originals
   never change across resizes.
3. **The trap, on paper.** Write §1's mutable square mentally (or in a
   scratch file): run `stretch()` and watch area 16 ≠ 20. Name the
   broken gates.
4. **Square lawfully.** Inherit, then widen honestly; assert result
   types (`instanceof SquareShape` false after widen).
5. **Circle + Canvas.** Independent subtype joins with zero canvas edits.

Final design: [`examples/shapes/src/shape.ts`](./examples/shapes/src/shape.ts)
(plus `rectangle-shape.ts`, `circle-shape.ts`, `canvas.ts`) with tests
in [`examples/shapes/tests/shapes-lsp.test.ts`](./examples/shapes/tests/shapes-lsp.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **10 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| LSP gate | Test(s) |
|---|---|
| Postconditions (finite ≥ 0) | contract loop over rectangle/square/circle through `Shape[]`: finite, non-negative area/perimeter |
| History (queries stable) | repeated `area()` identical in loop; resizes leave originals untouched (width/height/radius assertions) |
| Invariants (identity facts) | square-as-rectangle: width == height == side at birth; widening returns non-square rectangle with correct area |
| Preconditions (uniform refusal) | zero/negative/NaN dimensions rejected by shared guard in every kind; invalid resizes refused |
| Substitutability end-to-end | `Canvas` totals/largest over mixed kinds with no kind branches; empty-canvas largest refused |

Edge cases deliberately covered: equal-side resize of a square
(still 4×4 area-correct, type honestly widened), exact perimeter
arithmetic. Not tested: the §1 mutable trap as shipped code (it lives
in the lesson text as the cautionary design — deliberately not in `src/`).

---

## 7. Design decisions and notes

- **Decision made:** immutable shapes; `SquareShape` lawfully extends
  `RectangleShape` because resizes return new objects and widen
  honestly to `RectangleShape`; `CircleShape` joins via the `Shape`
  contract; `Canvas` depends only on that contract.
- **Alternatives rejected:** mutable square (invariant/history break),
  sibling-only shapes (loses true rectangle-ness), composed square
  (unnecessary while immutability makes inheritance lawful) — §4.
- **Local note:** [001-shapes-lsp-design](./design-decisions/001-shapes-lsp-design.md)
- **Design review in one breath:** for any proposed subtype, run the
  four gates out loud. Inheritance is earned at the gates, not at the
  `extends` keyword.

---

## 8. Common mistakes / code smells

- **Signature-only thinking.** “It compiles as a subtype, therefore it
  substitutes.” — §1 compiles perfectly and lies through every call.
- **Setter syncing.** Square setters that secretly move both fields —
  invariant violations wearing a fix's clothing.
- **Refusal as repair.** Throwing where the base promised success
  merely swaps which gate breaks (preconditions).
- **Query mutation.** `area()` that caches-and-drifts or counters that
  tick on read — history broken invisibly until the second payroll run.
- **Fat base promises.** Contracts guaranteeing behavior some kinds
  cannot honor (flight for all birds) — narrow the promise (§2.4.1),
  don't force the subtype.
- **Untested substitutability.** Subtypes shipped without a contract
  loop through base references — violations found by clients instead.
- **Deep + fragile combo.** Violations compounded by hierarchy depth:
  each level re-promises what ancestors heard (§2.2 × Stage 2 Lesson 03).

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. `stretch(square)` returns 16, not 20. Which gates fail, and why
   doesn't making setters throw fix it?
   <details><summary>Answer</summary>Invariants + history (and weakened
   postcondition): base clients may set width/height independently.
   Throwing instead strengthens preconditions — a different gate, same failure.</details>
2. Why is immutable `SquareShape` (this lab) lawful where mutable is not?
   <details><summary>Answer</summary>No mutation sequences exist to break:
   width/height are facts, resizes return new honest types, originals
   never change — all four gates hold through rectangle references.</details>
3. A subtype's `area()` returns `NaN` for radius 0… but radius 0 is
   rejected at construction. Violation or not?
   <details><summary>Answer</summary>Not reachable: precondition (valid
   construction) excludes it. LSP gates apply to inputs the contract
   *accepts* — constructor refusal is the precondition doing its job.</details>
4. `monthlyPay()` in some subtype increments a counter each call.
   Which gate, discovered how?
   <details><summary>Answer</summary>History: base-legal repeated queries
   drift. Discovered by the contract-loop repeatability assertion —
   exactly Stage 2 Lesson 03's payroll test shape.</details>
5. Small modification: shapes gain mutable `scale(factor)` in-place.
   Square again — redesign or not?
   <details><summary>Answer</summary>Uniform scaling preserves squareness
   (both dims × factor), so a lawful `scale` can exist on the base
   contract with square scaling both — *only* if the base promise is
   uniform-by-design. Independent axis-scaling would break it again.</details>

Then do the exercise:
[01-birds](./exercises/01-birds.md) — design a base contract a penguin
can lawfully keep. Its complete reference solution is always in
[`solutions/`](../../../solutions/03-design-principles/04-solid-lsp/01-birds/README.md).

---

## 10. Further reading and references

- [SOLID quick reference](../../../reference/design-principles/solid.md)
  — LSP checks beside its siblings
- [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)
  — override covariance rules behind §2.6
- [Glossary](../../../docs/glossary/glossary.md) — LSP row
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [03-solid-ocp](../03-solid-ocp/README.md)
- Next lesson: [05-solid-isp](../05-solid-isp/README.md) — contracts
  small enough to keep substitutability promises

## Completion check

- [ ] I can state and apply the four LSP gates to a candidate subtype.
- [ ] I can explain the mutable square trap and the immutable repair.
- [ ] I can write a contract-loop test over base references.
- [ ] I ran the tests and can explain honest widening assertions.
- [ ] I reviewed at least one violation shape (pre/post/invariant/history).
- [ ] I completed the exercise without copying the shapes solution.
