# Lesson: Inheritance Design

Inheritance design: specialization, behavioral subtyping and the Liskov
Substitution Principle, fragile base classes, deep hierarchies, and
when composition should replace the hierarchy.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 2 — Relationships & Dependencies
- **Topic folder:** `learning-path/02-relationships-and-dependencies/03-inheritance-design/`
- **Prerequisites:** [Stage 0 Lesson 04 — Inheritance](../../00-oop-foundations/04-inheritance/README.md)
  (mechanics) and [Lesson 01 — Relationship Types](../01-relationship-types/README.md)
  (generalization as a claimed relationship).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- judge a proposed subclass by behavioral subtyping, not by “common fields”;
- state LSP as four checkable promises (preconditions, postconditions,
  invariants, history);
- recognize fragile-base and deep-hierarchy risks before they bite;
- design a base whose protected surface is small, stable, and documented;
- switch to composition when a second variation axis appears.

---

## 1. Problem / motivation

Payroll must handle three employee kinds — salaried, hourly,
commissioned — all sharing identity facts and one monthly-pay question.

First attempt, inheritance by resemblance (“they all have names and
money amounts, so one big class with a kind flag”):

```typescript
export class Employee {
  kind: "salaried" | "hourly" | "commissioned";
  monthlySalary = 0;   // used by salaried… and ignored by others
  hourlyRate = 0;      // used by hourly…
  hoursWorked = 0;
  baseSalary = 0;      // used by commissioned…
  salesTotal = 0;

  monthlyPay(): number {
    if (this.kind === "salaried") return this.monthlySalary;
    if (this.kind === "hourly") return this.hourlyRate * this.hoursWorked;
    return this.baseSalary + this.salesTotal * 0.1; // commissioned
  }
}
```

Every employee carries every other kind's fields; every pay-rule change
edits the flag-switch; tests must set up irrelevant fields to reach one
branch. The resemblance was real, but the *shape* is wrong: these are
three specializations of one contract, and the contract is the design.

**Pause and predict:** add a fourth kind (“interns: flat stipend, capped
hours”). How many places change above — and versus one new subclass
behind `monthlyPay()`?

---

## 2. Concept explanation

### 2.1 Specialization: kinds of a true subtype

**Specialization** means a subclass represents a genuine *kind* of the
base, differing in behavior the base contract anticipates:

- shared identity/guarantees come from the base (`Employee` validates
  id/name once for all kinds);
- each kind owns only its varying rule (salary vs. hours vs. commission);
- callers depend on the base promise (`monthlyPay()`), never on kind tests.

If the “subclass” differs mainly by *data shape* or *storage*, it is
probably not a specialization — it is a candidate for composition (§2.5).

### 2.2 Behavioral subtyping: the four promises (LSP, plainly)

A subtype is **behaviorally** sound when anything true through the base
type stays true through the subtype. The Liskov Substitution Principle
(preview; formal treatment Stage 3) as four checkable promises:

| Promise | Rule | Payroll instance |
|---|---|---|
| **Preconditions** may only *weaken* | Subtype accepts at least every input the base accepts | No kind refuses a valid employee id/name the base accepted |
| **Postconditions** may only *strengthen* | Subtype delivers at least what the base promises | `monthlyPay()` always finite `>= 0` |
| **Invariants** preserved | Base-true statements about state stay true | Identity validated once in base; pay repeatable until state changes |
| **History** respected | Sequences legal via base remain legal & sane via subtype | Calling `monthlyPay()` twice never drifts the answer |

Our test suite literally loops these promises over all three kinds
through base references — LSP as executable assertions, not slogans.

### 2.3 Classic violations to recognize

- **Strengthened precondition:** base `setGrade(g)` accepts 0–100; subtype
  refuses grades under 60 (“honors only”) — callers validly using 50 break.
- **Weakened postcondition:** base promises a total; subtype returns a
  *partial* total or throws unexpectedly on valid state.
- **Invariant break — the Square/Rectangle trap:** a mutable rectangle
  promises independent width/height setters; a square subtype forcing
  `width == height` makes `setWidth(5)` silently change height —
  base-legal sequences misbehave. (Immutable shapes dodge this trap,
  which is why Stage 0's exercise could use them safely.)
- **History break:** “queries don't mutate” promised by the base, but a
  subtype's `monthlyPay()` increments a counter each call — payroll
  run twice pays differently. Our lab's repeatability test catches
  exactly this shape.

### 2.4 Fragile base class: the base is an API to subclasses

A base class publishes three surfaces — public (callers), protected
(subclasses), and overridable hooks. Changing any of them is a breaking
change for every subclass, including ones in other files:

```text
base constructor now calls monthlyPay() to log a preview
  → at construction time, subclass fields don't exist yet
  → overrides read empty state / crash      (diagram 03)
```

Defenses, in order of leverage:

1. **Never call overridable methods from constructors** (fields first,
   hooks later — or don't hook at all).
2. **Keep the protected surface small and documented**: few hooks,
   stable call counts/order, stated invariants per subclass.
3. **Prefer composition for volatile internals** (§2.5) so base changes
   stop at its own class boundary.

### 2.5 Inheritance vs. composition: the second-axis test

Inheritance earns its keep with **one** axis of specialization
(employee kind → pay rule). Add a second independent axis — “also
salaried-but-contractor vs. salaried-but-permanent tax treatment” —
and the hierarchy must choose: cross-product subclasses, or a base
that knows two jobs at once. That is the signal to compose:

```text
Employee ──has-a──▶ PayPolicy (salaried | hourly | commissioned rules)
```

One `Employee` identity/lifecycle, pay rule swapped by composition —
both axes vary independently (Stage 0, Lesson 06). Rule of thumb:
**inherit identity + primary specialization; compose secondary variation.**

### 2.6 Deep hierarchies: depth is coupling

Each level adds: a constructor chain to trace, inherited hooks to
remember calling conventions for, and accidental-override surface.
Depth also hides *where* a behavior originated during debugging.
This curriculum's stance: **one deliberate level** (`Employee` →
kinds) until a second level proves itself by a real specialization
need — and even then, re-ask §2.5 before descending.

### 2.7 What good inheritance design does not solve

- It does not make a false is-a true: no amount of careful overriding
  fixes “a pension *is a* salary” modeling.
- LSP checks above are necessary, not sufficient: a subtype can pass
  all four and still be the wrong abstraction (wrong axis entirely).
- Deep hierarchies sometimes *are* the domain (taxonomic realism) —
  then the mitigations of §2.4 are the price, paid knowingly.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/payroll/`](./examples/payroll/README.md).

### Step A — The base: identity contract + the pay promise

```typescript
export abstract class Employee {
  #employeeId: string;
  #name: string;

  protected constructor(employeeId: string, name: string) {
    if (employeeId.trim().length === 0) {
      throw new Error("Employee id must not be blank.");
    }
    if (name.trim().length === 0) {
      throw new Error("Employee name must not be blank.");
    }
    this.#employeeId = employeeId.trim();
    this.#name = name.trim();
  }

  public get employeeId(): string { return this.#employeeId; }
  public get name(): string { return this.#name; }

  /** The promise: finite >= 0, stable until state changes. */
  public abstract monthlyPay(): number;

  protected static requireFiniteNonNegative(value: number, label: string): void {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`${label} must be a finite number >= 0.`);
    }
  }
}
```

### Step B — Three specializations, one promise each

```typescript
export class SalariedEmployee extends Employee {
  #monthlySalary: number;

  constructor(employeeId: string, name: string, monthlySalary: number) {
    Employee.requireFiniteNonNegative(monthlySalary, "Monthly salary");
    super(employeeId, name);
    this.#monthlySalary = monthlySalary;
  }

  public override monthlyPay(): number {
    return this.#monthlySalary;
  }
}

// HourlyEmployee: rate × recorded hours (recordHours mutates state;
// monthlyPay only reads it — the history promise).
// CommissionedEmployee: base + commissionRate × recorded sales.
```

Each subclass validates *its own* facts before `super()` (Stage 0
Lesson 04's chain), inherits identity validation, and implements only
its pay rule.

### Step C — Payroll through the base contract (LSP in action)

```typescript
const employees: Employee[] = [
  new SalariedEmployee("E-1", "Nadia", 3000),
  hourly,       // HourlyEmployee with recorded hours
  commissioned, // CommissionedEmployee with recorded sales
];

const service = new PayrollService(employees);
service.totalMonthlyPayroll(); // dispatch per kind — no kind tests
service.payslips();            // ["Nadia: 3000", "Omar: 200", "Salwa: 1200"]
```

**Read the class diagram as:** "one abstract base owning identity +
the pay promise; three kinds owning only their pay arithmetic.
`PayrollService` arrows point at the base type — substitutability is
the whole interaction." The run is drawn in
[`diagrams/02-payroll-sequence.md`](./diagrams/02-payroll-sequence.md);
the fragile-base failure mode in
[`diagrams/03-fragile-base.md`](./diagrams/03-fragile-base.md).

```mermaid
classDiagram
    class Employee {
        <<abstract>>
        -employeeId
        -name
        +monthlyPay() number
        #requireFiniteNonNegative(value, label) void
    }
    class SalariedEmployee {
        -monthlySalary
        +monthlyPay() number
    }
    class HourlyEmployee {
        -hourlyRate
        -hoursWorked
        +recordHours(hours) void
        +monthlyPay() number
    }
    class CommissionedEmployee {
        -baseSalary
        -commissionRatePercent
        -salesTotal
        +recordSale(amount) void
        +monthlyPay() number
    }
    class PayrollService {
        -employees
        +totalMonthlyPayroll() number
        +payslips() String[]
    }
    Employee <|-- SalariedEmployee
    Employee <|-- HourlyEmployee
    Employee <|-- CommissionedEmployee
    PayrollService --> Employee : depends on base contract
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Flag-and-fields god employee (§1) | Fast first draft | Every kind/version edits the center; irrelevant fields; precondition roulette per flag | Rejected: resemblance ≠ subtype design |
| **Chosen:** abstract base + 3 specializations | Pay rules isolated per kind; base contract testable once for all; payroll kind-blind | Subclasses coupled to base surface (fragile-base vigilance, §2.4) | Chosen — one axis, true subtypes |
| Pay-policy composition (`Employee` has-a `PayPolicy`) | Pay rules swap without identity hierarchy; second axis (tax treatment) composes cleanly | `Employee` becomes thinner; kind knowledge moves to assembly | The §2.5 answer when a second axis arrives — not yet needed |
| Three unrelated employee classes (no base) | Zero coupling | Identity validation, payroll loop, and contract duplicated ×3; kind tests everywhere | Rejected: shared contract is real here |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. Abstract `Employee(employeeId, name)` with validated identity and
   the shared numeric guard; abstract `monthlyPay()`.
2. `SalariedEmployee` (fixed salary), `HourlyEmployee` (rate × recorded
   hours), `CommissionedEmployee` (base + rate% of recorded sales) —
   each validating its own facts before `super()`.
3. `PayrollService(employees)`: defensive copy, non-empty/null-free;
   `totalMonthlyPayroll()` and `payslips()` through base references only.

Build it in small steps:

1. **Contract first.** Write the four LSP promises (§2.2) as test
   sentences before any subclass.
2. **Base + salaried.** Identity once; simplest pay rule.
3. **Stateful kinds.** Hourly/commissioned: state-changing recorders,
   read-only pay queries. *Pause:* call `monthlyPay()` twice — what
   must the second call return, and which promise is that?
4. **Violation drill (on paper).** Invent a `InternEmployee` whose pay
   throws when hours are 0. Which promise breaks? Would payroll tests
   catch it through base references?
5. **Fragile-base audit.** List every protected/overridable surface;
   for each, write its calling contract (when called, how often,
   what state it may assume).

Final design: [`examples/payroll/src/employee.ts`](./examples/payroll/src/employee.ts)
(plus the three kind files and `payroll-service.ts`) with tests in
[`examples/payroll/tests/payroll.test.ts`](./examples/payroll/tests/payroll.test.ts).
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

| Promise / idea | Test(s) |
|---|---|
| Base invariants inherited | blank id/name rejected identically by all three kinds |
| Subtype rules | fixed salary; rate × hours (grows only on `recordHours`); base + commission on recorded sales |
| Repeatability (history) | `monthlyPay()` twice returns the same value in every kind — queries never drift |
| Precondition discipline | invalid salary/rate/sale/hour inputs refused before `super()`/state change, totals unchanged |
| Substitutability end-to-end | mixed `Employee[]` payroll totals and payslips with no kind branching |
| Construction/roster guards | empty/null rosters rejected; roster defensively copied |

Edge cases deliberately covered: hourly employee with zero hours pays
0 (contract holds), fractional commission math via closeTo. Not tested:
tax/pension axes (the §2.5 composition conversation, deliberately future).

---

## 7. Design decisions and notes

- **Decision made:** one-level hierarchy on a narrow base (identity +
  guards + pay promise); kinds own only pay arithmetic and their
  recordable state; payroll depends on the base contract exclusively.
- **Alternatives rejected:** flag god-employee, unrelated classes,
  pay-policy composition (premature for one axis) — reasons in §4.
- **Local note:** [001-payroll-inheritance-design](./design-decisions/001-payroll-inheritance-design.md)
- **Design review in one breath:** every subclass passes the §2.2
  table row by row, and the base's protected surface fits in one
  screen — that is what “designed inheritance” means operationally.

---

## 8. Common mistakes / code smells

- **Resemblance inheritance.** “They share fields” instead of a true
  subtype contract — the §1 flag class with `extends` sprinkled on.
- **Strengthened preconditions.** A subtype refusing inputs the base
  accepts (minimum hours, non-zero sales…) — base-valid callers break.
- **Weakened postconditions.** Partial totals, silent caps, surprise
  throws on valid state — payroll through base references goes wrong.
- **History breaks.** Pay/query methods that mutate on read — the
  second call lies. Queries must be repeatable (§2.2).
- **Constructor hook calls.** Base constructors invoking overridable
  methods before subclass fields exist (§2.4, diagram 03) — cryptic
  crashes attributed to the wrong class.
- **Deep hierarchies by accretion.** Level added per tweak until
  nobody can say where `monthlyPay` arithmetic lives. Flatten or compose.
- **Protected-field spelunking.** Subclasses reaching into base
  protected mutable state and corrupting invariants the base promised.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. A proposed `InternEmployee.monthlyPay()` throws when recorded hours
   are zero. Which LSP promise breaks, and who discovers it?
   <details><summary>Answer</summary>Postcondition: the base promises a
   finite number for valid state; zero hours is valid (hourly pays 0).
   Payroll through base references discovers it mid-run.</details>
2. Why is `monthlyPay()` twice the same value a *history* promise,
   not just politeness?
   <details><summary>Answer</summary>Base-legal call sequences must stay
   sane through subtypes: a query that increments state makes the
   second identical run pay differently — observable via the base.</details>
3. The base constructor starts calling `monthlyPay()` for logging.
   What breaks, and what is the defense rule?
   <details><summary>Answer</summary>Subclass fields don't exist yet;
   overrides read empty state or crash. Rule: never call overridable
   methods from constructors (§2.4).</details>
4. Tax treatment (contractor vs. permanent) arrives as a second axis.
   Inheritance or composition — and the deciding question?
   <details><summary>Answer</summary>Composition: pay-kind and tax-kind
   vary independently; the deciding question is “does the second axis
   cross-cut the first?” (§2.5).</details>
5. Small modification: `Manager extends SalariedEmployee` adds a team
   bonus. One level deeper — justified or smell?
   <details><summary>Answer</summary>Justified only if “manager” is a
   true behavioral subtype with its own pay rule needing base
   identity+salary. If it is just salary+bonus data, a bonus field/
   policy on the salaried kind (or composition) is shallower and safer.</details>

Then do the exercise:
[01-rental-vehicles](./exercises/01-rental-vehicles.md) — price kinds
behind one rental contract. Its complete reference solution is always
in [`solutions/`](../../../solutions/02-relationships-and-dependencies/03-inheritance-design/01-rental-vehicles/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)
  — abstract members and override mechanics
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  generalization arrows in §3
- [Glossary](../../../docs/glossary/glossary.md) — polymorphism, LSP,
  abstract class rows
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [02-cardinality-and-lifecycle](../02-cardinality-and-lifecycle/README.md)
- Next lesson: [04-dependency-design](../04-dependency-design/README.md)

## Completion check

- [ ] I can state the four LSP promises against this lab's code.
- [ ] I can spot a strengthened precondition / history break in a proposed override.
- [ ] I can explain constructor-hook fragility with the diagram.
- [ ] I ran the tests and can explain the repeatability assertions.
- [ ] I can argue inheritance vs. composition for a second axis.
- [ ] I completed the exercise without copying the payroll solution.
