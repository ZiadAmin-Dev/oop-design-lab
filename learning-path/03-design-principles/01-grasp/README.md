# Lesson: GRASP

GRASP: nine responsibility-assignment guidelines — Information Expert,
Creator, Controller, Low Coupling, High Cohesion, Polymorphism, Pure
Fabrication, Indirection, Protected Variations — used as questions,
not rules.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 3 — Design Principles (GRASP & SOLID)
- **Topic folder:** `learning-path/03-design-principles/01-grasp/`
- **Prerequisites:** Stage 1 complete in reading order (responsibilities,
  cohesion/coupling, Tell Don't Ask were previews of this lesson's answers)
  and Stage 2 (relationships, dependency direction).
- **Reference pages:**
  [GRASP quick reference](../../../reference/design-principles/grasp.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- assign any responsibility by asking the right GRASP question first;
- name which principle decided each assignment in the lab — and which
  principles you deliberately did *not* invoke;
- distinguish Controller-as-coordinator from God Object;
- invoke Pure Fabrication and Indirection without creating junk drawers;
- treat GRASP as thinking tools that can conflict, not a checklist to maximize.

---

## 1. Problem / motivation

Checkout, first version — one service doing every job:

```typescript
export class CheckoutService {
  private nextOrderNumber = 1;
  private savedOrders: any[] = [];

  placeOrder(customerName: string, lines: { name: string; price: number; qty: number }[]): string {
    // 1. compute the total by summing lines...
    // 2. charge a card via a hard-coded gateway URL + API client...
    // 3. invent the next order id from a counter field...
    // 4. save the order into an array field...
    // 5. format a receipt string...
    // 6. return it
  }
}
```

Every question a maintainer asks hits this one method:

- *Who owns the total?* Nobody — it's recomputed inline.
- *Who creates the order record?* The same method that charges it.
- *Who handles "place order" as a system event?* Also this method,
  buried inside charge/save/format code.
- *Payment provider changes?* Edit here. *Id format changes?* Edit here.

The design questions were never asked, so the answers accreted into one
grab-bag. **GRASP is the set of questions to ask** — Larman's
*General Responsibility Assignment Software Patterns* distilled into
nine named prompts. Not rules: prompts that, applied in the right
pressure moment, place each responsibility with a defensible owner.

**Pause and predict:** for “compute the total”, “create the next order
id”, and “charge the card” — which *different* GRASP questions assign
each one? (If your answers differ per job, you already feel why nine
questions exist.)

---

## 2. Concept explanation

### 2.1 The nine questions (using the ones that name your pressure)

| Principle | Ask this question | Typical owner result |
|---|---|---|
| **Information Expert** | Who has the information needed? | Behavior goes to the object holding the data |
| **Creator** | Who should create this object? | The container/closely-using object (when simple) |
| **Controller** | Who handles this system event? | A small coordinator — not UI, not domain entity |
| **Low Coupling** | How little must classes depend on each other? | Prefer options limiting ripple effects |
| **High Cohesion** | Do these responsibilities belong together? | Split classes serving unrelated goals |
| **Polymorphism** | How vary behavior without conditionals? | Contract + implementations vary behind it |
| **Pure Fabrication** | No domain owner fits — who helps? | Invented helper with one clear job |
| **Indirection** | Two objects too directly linked — what sits between? | A contract/intermediary decouples them |
| **Protected Variations** | What will change? | Stable boundary around the variation point |

**Usage rule (the reference's first trap): apply the one (or two)
principles that name the actual pressure — never all nine at once.**
A design review that recites all nine for every class has understood none.

### 2.2 Information Expert: behavior lives beside its data

*Question: who has the information needed to do this?* The object
holding the data usually answers best: `Order` owns its lines, so
`Order` computes `subtotal` — callers ask for the total, never recompute
it (Stage 1, Lessons 03–04 in GRASP dress). Violations smell like
*feature envy*: code repeatedly reaching into another object's data to
do work that object should own.

### 2.3 Creator: creation follows containment and use

*Question: who should create this object?* Long-standing heuristics —
the object that **contains**, **aggregates**, or **closely uses** the
new one: `Order` creates its `OrderLine`s; `PlaceOrderService.beginCheckout`
creates the `Order` it will coordinate (its use-case boundary).
Counter-pressure: factory complexity is real — Creator is a heuristic
until creation needs policy (validation across many objects, providers),
at which point a dedicated creator/fabrication is honest design.

### 2.4 Controller: system events need a handle, not a home

*Question: who receives "place this order"?* A **Controller** — small
application object that sequences experts without becoming one.
Forbidden hosts: the UI/request handler (testability dies, rules leak
into transport) and a domain entity (an `Order` should not coordinate
payments). The failure mode to police: Controller by name, God Object
by behavior — sequencing only (§7 test: remove sequencing and the class
should have almost nothing left).

### 2.5 Low Coupling + High Cohesion: the two quality checks

These two judge the *result* of assignments rather than assigning:

- **Low Coupling:** depend on contracts and few collaborators; count
  arrows that land on concretes (Stage 2, Lesson 04's graph). Each
  concrete arrow is a ripple waiting to happen.
- **High Cohesion:** each class passes Lesson 03's test — describe it
  without “and”. Assignments from the other seven principles should
  *produce* cohesive, loosely coupled results; when they don't, the
  assignment pressure was misread.

### 2.6 Polymorphism: variation without conditionals

*How do we handle a family of behaviors?* Define the contract once
(`PaymentProvider.charge`) and let implementations vary behind it
(Card, Cash — Stage 0, Lesson 05's dispatch) instead of `if (kind === ...)`
at every call site. GRASP's framing: polymorphism is the *assignment
answer* when the variation axis is already known — the caller assigns
the job to "whichever implementation was injected".

### 2.7 Pure Fabrication: invented objects with honest jobs

*No domain object fits — what now?* Invent one — **with a single clear
responsibility and a domain-flavored name**. `OrderIdGenerator`
(sequencing ids) and `ReceiptFormatter` (presentation) are fabrications:
not things in the cafe/shop story, but real responsibilities that would
otherwise pollute domain objects or the controller. The trap (reference):
fabrication ≠ license for `Manager`/`Helper` junk drawers. Name the job
or don't create the class.

### 2.8 Indirection: put a contract between tight pairs

*Two objects too directly linked — what sits between?* An intermediary
contract: `OrderRepository` between checkout and storage,
`PaymentProvider` between checkout and processors. Indirection is
Stage 2 Lesson 04's direction-flip, seen from the assignment side:
the consumer's arrow lands on the contract; volatility lives behind it.
Cost to admit: one more hop to trace — justified only by real variation
or testability pressure.

### 2.9 Protected Variations: shield the core from forecast change

*What is likely to change?* Wrap it in a stable boundary so the change
stays behind it: payment providers (this lab), tax rules, notification
channels, file formats. Stage 1, Lesson 06 developed the budgeting
rules (evidence before abstraction); GRASP's name for the move is this.
PV says *where* to be stable; §2.1's usage rule says spend it only on
forecast variation.

### 2.10 When principles conflict (they will)

GRASP principles are guidelines that trade against each other:

- **Polymorphism vs. simplicity:** a contract for one implementation is
  speculation (Stage 1, Lesson 06).
- **Controller vs. Information Expert:** sequencing wants a coordinator;
  computation wants the data owner. Both can be right — that is why
  `PlaceOrderService` sequences while `Order` computes.
- **Creator vs. Low Coupling:** containers creating parts is convenient
  until creation needs policy spanning many containers.

Naming the conflict explicitly *is* the design skill. A PR discussion
that says “Creator says service, Low Coupling says repository — picking
Creator here because id policy lives once” is GRASP working as intended.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/checkout/`](./examples/checkout/README.md). §1's method,
dissolved into assigned responsibilities:

### Step A — Expert + Creator: `Order` (and its facts)

```typescript
export class Order {
  #lines: MutableLine[] = []; // created only by addLine (Creator)

  public get subtotal(): number {   // Information Expert: lines live here
    return this.#lines.reduce(
      (sum, line) => sum + line.product.price * line.quantity,
      0,
    );
  }

  public assertCanBePlaced(): void { /* empty / already-placed refusals */ }
  public place(): void {
    this.assertCanBePlaced();
    this.#placed = true;
  }
}
```

`Product` is the matching fact object (validated sku/name/price,
getters only — Information Expert for its own price).

### Step B — Protected variation + fabrication: providers and helpers

```typescript
export interface PaymentProvider {
  charge(amount: number, customerName: string): string;
}

export class CardPaymentProvider implements PaymentProvider { /* ... */ }
export class CashPaymentProvider implements PaymentProvider { /* ... */ }

export interface OrderIdGenerator { nextId(): string; } // Pure Fabrication
export class SequentialOrderIdGenerator implements OrderIdGenerator { /* ORD-0001… */ }

export interface OrderRepository { // Indirection
  save(order: Order): void;
  findById(orderId: string): Order | undefined;
}
```

### Step C — Controller: sequence experts, decide nothing

```typescript
export class PlaceOrderService {
  #paymentProvider: PaymentProvider;
  #idGenerator: OrderIdGenerator;
  #repository: OrderRepository;
  #formatter: ReceiptFormatter;

  public beginCheckout(customerName: string): Order {
    return new Order(this.#idGenerator.nextId(), customerName);
  }

  public placeOrder(order: Order): string {
    order.assertCanBePlaced(); // the ORDER refuses — service doesn't decide

    const paymentReceipt = this.#paymentProvider.charge(
      order.subtotal,          // asked, not recomputed
      order.customerName,
    );

    order.place();
    this.#repository.save(order);
    return this.#formatter.format(order, paymentReceipt);
  }
}
```

Charge-before-place is deliberate sequencing: a declined payment leaves
the order open and unsaved (tested). The full conversation is drawn in
[`diagrams/02-place-order-sequence.md`](./diagrams/02-place-order-sequence.md);
the principle-to-owner map in
[`diagrams/03-grasp-map.md`](./diagrams/03-grasp-map.md).

**Read the class diagram as:** "five kinds of owners: facts (`Product`),
expert+creator (`Order`), protected variation (`PaymentProvider`),
fabrications (`OrderIdGenerator`, formatter), indirection seam
(`OrderRepository`), and one Controller sequencing them all. Every
arrow lands on a contract or a named expert."

```mermaid
classDiagram
    class Order {
        -lines
        -placed
        +addLine(product, quantity) void
        +subtotal number
        +assertCanBePlaced() void
        +place() void
    }
    class Product {
        -sku
        -name
        -price
    }
    class PaymentProvider {
        <<interface>>
        +charge(amount, customer) String
    }
    class CardPaymentProvider {
        +charge(amount, customer) String
    }
    class OrderIdGenerator {
        <<interface>>
        +nextId() String
    }
    class OrderRepository {
        <<interface>>
        +save(order) void
        +findById(id) Order
    }
    class PlaceOrderService {
        -paymentProvider
        -idGenerator
        -repository
        -formatter
        +beginCheckout(customer) Order
        +placeOrder(order) String
    }
    Order --> Product : lines of
    PlaceOrderService --> Order : places
    PlaceOrderService --> PaymentProvider : depends on contract
    PlaceOrderService --> OrderRepository : depends on contract
    PaymentProvider <|.. CardPaymentProvider
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| God checkout method (§1) | Fastest first version | Every GRASP question unanswered; changes ripple through charge/id/save/format together | Rejected: the lesson's disease |
| **Chosen:** GRASP-assigned experts + controller | Each responsibility has a named owner and question; providers/fakes swap freely | More classes/wiring; contract discipline | Chosen for this lesson |
| Domain entities doing everything (Order charges, stores, formats) | Fewer files | Order becomes god-by-another-name; infrastructure welded to domain | Rejected: Controller/Expert boundaries exist to prevent exactly this |
| Framework does it all (ORM entities + generated services) | Boilerplate vanishes | Assignment questions go underground into framework conventions — unreviewable | Legitimate at scale (Stage 9), not as a substitute for knowing the questions |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `Product(sku, name, price)` — validated facts, getter-only.
2. `Order(orderId, customerName)` — Creator of its lines (merge by
   product instance), Expert for `subtotal`, lifecycle `place()` with
   `assertCanBePlaced()` precondition and placed-order refusals.
3. Contracts + defaults: `PaymentProvider` (Card/Cash),
   `OrderIdGenerator` (sequential), `OrderRepository` (in-memory),
   `ReceiptFormatter` (plain text).
4. `PlaceOrderService(...)` — null-guarded injection of all four;
   `beginCheckout` (id + new order), `placeOrder` sequenced
   assert → charge → place → save → format.

Build it in small steps:

1. **Assign before coding.** For each §1 job, write the GRASP question
   you'll ask and the predicted owner. (Table in §2.1 is your cheat sheet.)
2. **Expert + Creator.** Order lines/subtotal/lifecycle; test refusals.
3. **Variations.** Payment contract + two implementations; id generator.
4. **Indirection.** Repository contract + in-memory default.
5. **Controller last.** Sequence only; then the fake-everything test —
   predict the call log before running.

Final design: [`examples/checkout/src/place-order-service.ts`](./examples/checkout/src/place-order-service.ts)
(plus `order.ts`, `product.ts`, `payment-provider.ts`,
`order-id-generator.ts`, `order-repository.ts`,
`receipt-formatter.ts`) with tests in
[`examples/checkout/tests/checkout.test.ts`](./examples/checkout/tests/checkout.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **17 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| GRASP assignment | Test(s) |
|---|---|
| Information Expert (`Order.subtotal`, `Product.price`) | subtotal from owned lines; snapshot copies cannot corrupt it |
| Creator (`Order` lines; service `beginCheckout`) | merge-by-instance lines; generated ids ORD-0001, ORD-0002 |
| Controller (sequencing only) | fake-collaborator log proves charge → place → save → format order and arguments |
| Protected Variations + Polymorphism | Card vs. Cash receipts through one contract; fake provider drives checkout unmodified |
| Pure Fabrication | sequential id generator zero-pads and increments exactly once per call |
| Indirection | repository contract used directly (save/find/duplicate rejection) without storage knowledge |
| Fail-fast coordination | declined charge leaves order open + repository empty; empty order refused before charging |

Edge cases deliberately covered: placed-order mutations refused,
empty/zero-charge guards in providers, duplicate saves. Not tested:
real gateways/persistence (behind contracts by design), concurrency.

---

## 7. Design decisions and notes

- **Decision made:** responsibilities assigned by GRASP questions —
  Expert (Order/Product facts), Creator (Order lines, service-born
  orders), Controller (sequencing service), Protected Variations +
  Indirection (payment/repository contracts), Pure Fabrication
  (id generator, formatter) — with Low Coupling/High Cohesion as the
  post-checks, not extra classes.
- **Alternatives rejected:** god checkout method, domain-entity-does-all,
  framework-magic assignment — reasons in §4.
- **Local note:** [001-checkout-grasp-assignments](./design-decisions/001-checkout-grasp-assignments.md)
- **Design review in one breath:** for any method, ask “which GRASP
  question put this here?” If the answer is “convenience”, the assignment
  is accidental — re-ask the questions.

---

## 8. Common mistakes / code smells

- **Checklist GRASP.** Reciting all nine principles per class instead of
  applying the one or two that name the actual pressure (§2.1's rule).
- **Controller-as-god.** The coordinator absorbs computation, storage,
  and formatting “while it's here” — sequencing is its whole job (§2.4 test).
- **Creator cargo cult.** Containers creating everything (even what
  they neither contain nor use) because “Creator said so” — creation
  heuristics need the containment justification, not the slogan.
- **Fabrication junk drawers.** `Utils`/`Manager` classes collecting
  unrelated helpers under Pure Fabrication's blessing — one job per
  fabrication, named by its job or not at all.
- **Expert envy.** Recomputing another object's data in the controller
  (summing order lines externally) instead of asking the expert —
  feature envy with extra steps.
- **Indirection without variation.** Contracts between every pair of
  classes “for decoupling” where nothing varies — hops without payoff
  (Stage 1, Lesson 06's evidence rule still applies).
- **Principles as weapons.** “GRASP says…” ending arguments instead of
  starting them — the questions are prompts for trade-off talk (§2.10).

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. “Compute the order total” — which GRASP question assigns it, to whom?
   <details><summary>Answer</summary>Information Expert: the Order owns
   the lines, so Order computes subtotal. The service asks, never sums.</details>
2. Who creates an `OrderLine`, and which principle decides?
   <details><summary>Answer</summary>The Order (Creator): it contains
   lines exclusively, so `addLine` creates/merges them internally.</details>
3. Why is `PlaceOrderService` allowed to exist without being a God Object?
   <details><summary>Answer</summary>Controller: it only sequences the
   system event across experts/contracts. Remove sequencing and it has
   no other behavior — the §2.4 test.</details>
4. A reviewer demands an interface for `Product` “for polymorphism”.
   GRASP-honest response?
   <details><summary>Answer</summary>Polymorphism answers variation;
   one product kind with no variation axis earns no contract yet.
   Evidence first (Stage 1, Lesson 06) — the principle names pressure,
   not mandates.</details>
5. Small modification: orders must also be *emailed receipts*. Which
   existing boundary absorbs it with least change?
   <details><summary>Answer</summary>A new `ReceiptSender`-style
   collaborator behind its own contract (Pure Fabrication/Indirection),
   sequenced by the controller after formatting — Order untouched.</details>

Then do the exercise:
[01-cinema-tickets](./exercises/01-cinema-tickets.md) — assign every
responsibility with named GRASP questions. Its complete reference
solution is always in
[`solutions/`](../../../solutions/03-design-principles/01-grasp/01-cinema-tickets/README.md).

---

## 10. Further reading and references

- [GRASP quick reference](../../../reference/design-principles/grasp.md)
  — the nine questions as a table
- [SOLID](../../../reference/design-principles/solid.md) — the Stage 3
  principles that formalize several GRASP outcomes (next lessons)
- [Glossary](../../../docs/glossary/glossary.md) — cohesion, coupling,
  dependency definitions
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous stage: [Stage 2 Lesson 04 — Dependency Design](../../02-relationships-and-dependencies/04-dependency-design/README.md)
- Next lesson: [02-solid-srp-ocp](../02-solid-srp-ocp/README.md)

## Completion check

- [ ] I can assign responsibilities by asking GRASP questions aloud.
- [ ] I can tell Controller sequencing from domain expertise.
- [ ] I can invoke Pure Fabrication without creating a junk drawer.
- [ ] I ran the tests and can explain the fake-collaborators proof.
- [ ] I reviewed at least one principle conflict (§2.10) in the lab.
- [ ] I completed the exercise without copying the checkout solution.
