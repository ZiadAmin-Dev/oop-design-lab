# Lesson: Object-Oriented Thinking

Object-oriented thinking: procedural vs. OOP, identifying objects from
requirements, real-world/business concepts, collaborators,
behavior-oriented vs. data-oriented design.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 1 — Object-Oriented Design Fundamentals
- **Topic folder:** `learning-path/01-object-oriented-design/01-object-oriented-thinking/`
- **Prerequisites:** Stage 0 complete in reading order — especially
  [Lesson 06 — Composition](../../00-oop-foundations/06-composition/README.md) and
  [Lesson 07 — Delegation](../../00-oop-foundations/07-delegation/README.md),
  whose collaborators this lesson puts to work.
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [GRASP](../../../reference/design-principles/grasp.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- explain procedural vs. object-oriented thinking as a difference in
  *where behavior lives*, not in syntax;
- run a repeatable method that turns requirement sentences into
  candidate objects, responsibilities, and collaborators;
- tell actors, values, and external systems apart from domain objects;
- design behavior-oriented objects (they know, do, and refuse) instead
  of data-oriented records manipulated by outside functions.

---

## 1. Problem / motivation

A small cafe needs an ordering program. The requirements, in plain
sentences:

> A customer builds an order from menu items. An order has a subtotal,
> may receive a percentage discount, and is submitted when finished.
> After submission it can no longer change. A receipt shows the lines,
> the discount, and the total.

The quick design many people write first is **procedural**:

```typescript
interface OrderData {
  items: { name: string; price: number; quantity: number }[];
  submitted: boolean;
}

function addItem(order: OrderData, name: string, price: number, quantity: number): void {
  // caller must remember: not submitted? valid quantity? merge duplicates?
  order.items.push({ name, price, quantity });
}

function total(order: OrderData): number {
  // discount logic lives here... and in every other caller that
  // needs a total, unless they all remember to call this function.
  return order.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
}
```

It works — until it doesn't:

1. **Rules live in callers' memory.** "Submitted orders don't change"
   is enforced only if every caller checks `order.submitted` first.
   One forgetful caller corrupts the order.
2. **Every new operation edits the function pile.** Add "happy-hour
   pricing" and you hunt down every place that computes money.
3. **Data is naked.** `items` is a public array; anyone can push a
   negative-quantity line and totals become fiction.

Stage 0 gave us the tools (encapsulation, polymorphism, composition).
This lesson is about the *thinking* that aims them: **find the objects
in the problem, give each a responsibility, and let them collaborate —
behavior living with the data it protects.**

**Pause and predict:** in the requirements above, underline every noun.
Which underlined words would you *not* turn into classes — and why?

---

## 2. Concept explanation

### 2.1 Procedural vs. object-oriented thinking

| | Procedural thinking | Object-oriented thinking |
|---|---|---|
| Center of gravity | Steps and functions | Objects with responsibilities |
| Data | Records passed around | State hidden inside its owner |
| Rules | Enforced by callers' discipline | Enforced by the owning object |
| Change | Edit the function pile | Add/adjust a collaborator |
| Question asked | "What steps happen?" | "Who knows this? Who does this? Who refuses that?" |

OOP is not "classes instead of functions". A class full of public
fields plus a service class of functions operating on it is procedural
design wearing a costume (§8). The thinking difference is *where
behavior and its protecting rules live*.

### 2.2 Identifying objects: nouns are hints, not classes

The classic beginner move — underline nouns, make a class per noun —
produces class soup. Nouns in cafe requirements include *customer,
latte, menu, price, discount, receipt, Tuesday-after-next*, most of
which should not become classes. Run each candidate through filters:

| Filter question | If yes | Cafe example |
|---|---|---|
| Is it an actor sending messages from outside the system? | Actor, not (yet) a domain object | *customer* — sends `addItem`, wants a total |
| Is it a simple value with no lifecycle? | Value, maybe a tiny value object | *price* — a number on a `MenuItem` |
| Does it have identity + state + behavior the system must protect? | Candidate domain object | *order* — lines, lifecycle, totals |
| Is it an external system's job? | Collaborator behind an interface | *printing* — a `ReceiptPrinter` contract |
| Does it change over time under rules? | Object with invariants | *discount* — a policy with a range rule |

Only survivors earn a class — and even then, a value like `MenuItem`
(name + validated price, no lifecycle) is a deliberately *small* object.

### 2.3 Responsibilities: know, do, refuse

For each surviving candidate, write three filters before any code:

- **Know:** what state does it own? (`Order` knows its lines.)
- **Do:** what behavior does it offer? (`addItem`, `submit`.)
- **Refuse:** what invalid requests does it reject, and how?
  (`submit` on empty; changes after submission.)

Responsibilities phrased as `know/do/refuse` give you the public
interface almost mechanically — and they are testable statements (§6).

### 2.4 Behavior-oriented vs. data-oriented design

**Data-oriented:** objects are records; behavior lives in external
functions that reach in and manipulate fields. Flexible for scripts,
fragile for rules — every function must re-derive the invariants.

**Behavior-oriented:** objects own their state and offer behavior;
outside code *tells* them what to do (`order.addItem(...)`,
`order.submit()`) instead of asking for raw data and computing answers
itself. Pronouns to notice in your own code: if you write
`total(order)` far away, you are data-oriented; if you write
`order.total`, the order is behavior-oriented.

Tell-Don't-Ask as a formal principle arrives in Stage 1 later topics;
here it is enough to feel the difference in where knowledge sits.

### 2.5 Collaborators and messages

Objects rarely work alone. In our design:

- `Order` **collaborates with** a `DiscountPolicy` — it asks the policy
  "how much discount?", never containing pricing rules itself;
- `Order` **collaborates with** a `ReceiptPrinter` — printing is
  presentation, someone else's responsibility;
- the *customer* is an actor, not a domain object, because the system
  needs no customer state or rules in this scope.

Drawing who-sends-what-to-whom (the sequence diagram in
[`diagrams/`](./diagrams/README.md)) is a design activity, not
documentation afterthought: it exposes missing responsibilities early.

### 2.6 Ubiquitous language: names from the domain

Class and method names should be the business's own words — `MenuItem`,
`subtotal`, `submit` — not tech words (`DataManager`, `Helper`,
`processStuff`). Shared vocabulary between requirements, code, and
tests is what makes a design reviewable by non-programmers. When a
requirement sentence and a method name disagree, one of them is wrong.

### 2.7 What this thinking does not solve

- It does not guarantee the *right* boundaries — first sketches are
  hypotheses that change requests will test (Stage 1, Lesson 06 — Design for Change).
- Noun/verb analysis alone cannot assign responsibilities; §2.3's
  filters and change-pressure thinking do that work.
- More objects is not more object-oriented. A value that needs no
  protection does not need a class.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/cafe-order/`](./examples/cafe-order/README.md). We build it
the way §2 thinks: requirements → candidates → responsibilities →
collaborators → classes.

### Step A — Candidates after filtering

| Candidate | Verdict | Know / Do / Refuse |
|---|---|---|
| customer | Actor (sends messages) | — |
| menu item | Small value object | Knows name + validated price; refuses blank/invalid |
| order | **Domain object** | Knows lines + lifecycle; does add/submit/total; refuses empty submit, post-submit changes |
| discount | Collaborator (policy) | Knows percent rule; does `discountFor(subtotal)` |
| receipt | External presentation | `ReceiptPrinter` contract, default plain-text impl |

### Step B — The small objects: `MenuItem` and the discount policy

```typescript
export class MenuItem {
  #name: string;
  #price: number;

  constructor(name: string, price: number) {
    if (name.trim().length === 0) {
      throw new Error("Menu item name must not be blank.");
    }
    if (!Number.isFinite(price) || price < 0) {
      throw new RangeError("Menu item price must be a finite number >= 0.");
    }
    this.#name = name.trim();
    this.#price = price;
  }

  public get name(): string { return this.#name; }
  public get price(): number { return this.#price; }
}

export interface DiscountPolicy {
  discountFor(subtotal: number): number;
}

export class PercentageDiscount implements DiscountPolicy {
  constructor(percent: number) { /* validated 0..100 */ }
  public discountFor(subtotal: number): number {
    return subtotal * (this.#percent / 100);
  }
}
```

### Step C — The order: behavior, lifecycle, and a delegated price

```typescript
export class Order {
  #lines: MutableLine[] = [];
  #discountPolicy: DiscountPolicy;
  #submitted = false;

  constructor(discountPolicy: DiscountPolicy = new NoDiscount()) {
    if (discountPolicy == null) {
      throw new Error("A discount policy is required.");
    }
    this.#discountPolicy = discountPolicy;
  }

  public get subtotal(): number {
    return this.#lines.reduce(
      (sum, line) => sum + line.item.price * line.quantity,
      0,
    );
  }

  /** Delegated: the order asks, the policy decides. */
  public get discount(): number {
    return this.#discountPolicy.discountFor(this.subtotal);
  }

  public get total(): number {
    return this.subtotal - this.discount;
  }

  public submit(): void {
    if (this.#submitted) {
      throw new Error("This order has already been submitted.");
    }
    if (this.#lines.length === 0) {
      throw new Error("An empty order cannot be submitted.");
    }
    this.#submitted = true;
  }
}
```

### Step D — Printing belongs to a collaborator, not the order

```typescript
const order = new Order(new PercentageDiscount(10));
order.addItem(new MenuItem("Latte", 4), 2);
order.submit();

const receipt: ReceiptPrinter = new PlainTextReceiptPrinter();
receipt.print(order); // asks the order for views; order never formats
```

**Read the class diagram as:** "`Order` is the behavior-owning center.
It *has* menu items and a discount policy, and *asks* a printer
collaborator to render it. The customer never appears as a class —
an actor, filtered out in Step A." The message flow is drawn in
[`diagrams/02-place-order-sequence.md`](./diagrams/02-place-order-sequence.md).

```mermaid
classDiagram
    class Order {
        -lines
        -discountPolicy
        -submitted
        +lines
        +subtotal
        +discount
        +total
        +addItem(item, quantity) void
        +submit() void
    }
    class MenuItem {
        +String name
        +number price
    }
    class DiscountPolicy {
        <<interface>>
        +discountFor(subtotal) number
    }
    class PercentageDiscount {
        +discountFor(subtotal) number
    }
    class ReceiptPrinter {
        <<interface>>
        +print(order) String
    }
    Order --> MenuItem : has lines of
    Order --> DiscountPolicy : delegates discount to
    DiscountPolicy <|.. PercentageDiscount
    ReceiptPrinter <|.. PlainTextReceiptPrinter
    class PlainTextReceiptPrinter {
        +print(order) String
    }
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Procedural functions on `OrderData` (§1) | Fast to sketch; one file; fine for throwaway scripts | Rules live in callers' memory; new operations edit the pile; naked data | Rejected for domain behavior with invariants |
| **Chosen:** behavior-oriented `Order` + policy/printer collaborators | Invariants enforced by owner; pricing/printing vary independently; requirements language preserved in names | More classes up front; collaborators to wire | Chosen — matches where the domain's knowledge actually sits |
| God service class (`CafeService` doing orders, pricing, printing) | One obvious entry point | Procedural design in OO costume: every rule change edits the god; data still naked | Rejected: worst of both styles |
| Customer as a domain object too | Symmetric; ready if accounts arrive later | Speculative: no customer state/rules in requirements — YAGNI | Rejected now; add when a requirement gives the customer behavior |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `MenuItem(name, price)`: trimmed non-blank name; finite price `>= 0`;
   read-only from outside.
2. `DiscountPolicy` contract with `NoDiscount` and
   `PercentageDiscount` (validated 0–100) implementations.
3. `Order`: injected policy (default no-discount), guarded `addItem`
   (merge same item instance, whole quantities), computed
   `subtotal`/`discount`/`total`, `submit()` lifecycle guards,
   defensive-copy `lines`.
4. `ReceiptPrinter` contract + plain-text default that *asks* the order
   for views.

Build it in small steps, mirroring §2's method:

1. **Filter.** Start from the requirement sentences in §1. For each noun
   write actor / value / object / external — before writing any class.
2. **Responsibilities.** For survivors, write know/do/refuse in one
   line each. Predict the public interface from them.
3. **Small objects.** `MenuItem`, then the policy interface + two impls.
4. **The order.** Lifecycle first (`submit` guards), then lines/pricing
   by delegation. *Pause:* after `submit()`, which calls must refuse?
5. **Printer last.** It should need zero changes to `Order` — if it
   needs new public fields on the order, the boundary leaked.

Final design: [`examples/cafe-order/src/order.ts`](./examples/cafe-order/src/order.ts)
(plus `menu-item.ts`, `discount-policy.ts`, `receipt-printer.ts`) with
tests in
[`examples/cafe-order/tests/cafe-order.test.ts`](./examples/cafe-order/tests/cafe-order.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **21 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Thinking made testable | Test(s) |
|---|---|
| `MenuItem` knows/refuses | trimmed name/price held; blank name and invalid prices rejected; no outside assignment at run time |
| `Order` pricing by delegation | recording policy receives the subtotal; percentage policy arithmetic; default no-discount |
| `Order` lifecycle refuses | empty submit, double submit, add-after-submit all throw |
| Encapsulated lines | snapshot mutation cannot change totals; quantities validated |
| Collaborator independence | fake printer used without touching `Order`; orders independent per instance (via pricing tests) |
| Construction guards | null policy rejected for JavaScript callers |

Edge cases deliberately covered: free item (price `0` legal), merging
the same item instance, fractional quantities rejected. Not tested:
real receipt formatting/output devices, payments (an external actor's
job — a future collaborator, not this lesson's order).

---

## 7. Design decisions and notes

- **Decision made:** objects discovered by filtering requirement nouns
  through actor/value/object/external; `Order` owns lines, lifecycle,
  and totals; discount delegated to an injected policy; printing
  delegated to a printer collaborator; customer kept as actor.
- **Alternatives rejected:** procedural functions on naked data, god
  service class, speculative `Customer` object — reasons in §4.
- **Local note:** [001-cafe-order-discovery](./design-decisions/001-cafe-order-discovery.md)
- **Design review in one breath:** responsibilities are sentences you
  can say to the cafe owner ("the order refuses changes after
  submission"); coupling follows messages, not shared data; the
  boundary (order vs. printer vs. policy) is where knowledge changes
  independently — exactly what Stage 1 develops next.

---

## 8. Common mistakes / code smells

- **Noun harvesting.** One class per underlined noun = class soup with
  getters/setters. Filter (§2.2) before you type `class`.
- **Procedural in costume.** Public-field data objects + a `Service`
  class of functions manipulating them. Behavior must move *into* the
  owners; renaming functions as methods changes nothing.
- **Data-oriented totals.** Every caller computing `sum + discount`
  itself. If knowledge is duplicated at call sites, the object is not
  behavior-oriented yet.
- **Actors promoted to objects.** A `Customer` class with only a name
  field and no behavior is a data bag; wait for a requirement that
  gives customers rules (loyalty points…) before promoting them.
- **Tech-word naming.** `OrderDataManagerHelper` tells the cafe owner
  nothing. Ubiquitous language (§2.6) or it did not happen.
- **God object at birth.** One `Cafe` class knowing menu, orders,
  pricing, and printing — responsibilities fused before they were
  even identified. Split by know/do/refuse.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. In the requirements, why is *customer* not a domain class here?
   <details><summary>Answer</summary>The customer is an actor sending
   messages; the system needs no customer state or rules in scope.
   Promote only when a requirement gives customers behavior.</details>
2. What three questions assign an object's responsibilities?
   <details><summary>Answer</summary>Know (state it owns), do (behavior
   it offers), refuse (invalid requests it rejects).</details>
3. A caller computes `order.subtotal - order.discount` itself instead
   of reading `order.total`. Which smell is that?
   <details><summary>Answer</summary>Data-oriented design / Ask-instead-
   of-Tell: pricing knowledge leaked to callers instead of living in
   the order (and its policy).</details>
4. Where does discount *knowledge* live in our design, and why not in
   `Order`?
   <details><summary>Answer</summary>In the `DiscountPolicy`
   collaborator. Pricing rules change independently of orders; the
   order delegates via `discountFor(subtotal)`.</details>
5. Small modification: tomorrow every order needs a *table number*.
   Object, value, or field of what — and how do the filters decide?
   <details><summary>Answer</summary>A plain validated field (a value)
   on `Order` at first: it has no lifecycle or behavior of its own.
   It earns a class only if rules/behavior grow around it.</details>

Then do the exercise:
[01-bike-rental](./exercises/01-bike-rental.md) — discover objects from a
fresh requirements paragraph. Its complete reference solution is always
in [`solutions/`](../../../solutions/01-object-oriented-design/01-object-oriented-thinking/01-bike-rental/README.md).

---

## 10. Further reading and references

- [GRASP](../../../reference/design-principles/grasp.md) — Information
  Expert and Creator preview the responsibility questions of §2.3
- [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)
  — the syntax behind the small objects
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  reading the collaboration diagram in §3
- [Glossary](../../../docs/glossary/glossary.md) — policy, collaborator,
  responsibility terms as used here
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous stage: [Lesson 07 — Delegation](../../00-oop-foundations/07-delegation/README.md)
- Next lesson: [02-responsibilities-and-boundaries](../02-responsibilities-and-boundaries/README.md)

## Completion check

- [ ] I can explain procedural vs. behavior-oriented design by where
      rules live.
- [ ] I can filter requirement nouns into actor/value/object/external.
- [ ] I can write know/do/refuse responsibilities for a candidate object.
- [ ] I ran the tests and can point to delegation/lifecycle proofs.
- [ ] I reviewed the trade-offs, including procedural-in-costume.
- [ ] I completed the exercise without copying the cafe-order solution.
