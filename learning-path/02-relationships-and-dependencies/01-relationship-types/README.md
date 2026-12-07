# Lesson: Relationship Types

Relationship types: association, dependency, aggregation, composition,
generalization, realization — and choosing the honest one.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 2 — Object-Oriented Design Fundamentals… *Relationships & Dependencies*
- **Topic folder:** `learning-path/02-relationships-and-dependencies/01-relationship-types/`
- **Prerequisites:** Stage 0 Lessons 03–07 (inheritance, polymorphism,
  composition, delegation as *mechanics*); this lesson names and classifies
  every link between classes.
- **Reference pages:**
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- classify any A–B link as generalization, composition, aggregation,
  association, dependency, or none — and defend the choice;
- state the lifecycle and knowledge promises each type makes;
- read (and draw) UML relationship notation honestly, multiplicities included;
- pick the *weakest truthful* link, because weaker links ripple less.

---

## 1. Problem / motivation

A bookshop model, drawn naively:

```text
BookshopCatalog ── Book
Order ── OrderLine
Order ── Customer
ReceiptGenerator ── ReceiptFormatter
```

Four plain lines. Four completely different promises hiding underneath:

- Remove a book from the catalog → the book must **survive** (it can be
  sold elsewhere tomorrow).
- Delete the order → its lines should **mean nothing** (a line saying
  “3× Clean Code” is nonsense without its order).
- A customer **exists before and after** every order.
- A formatter is borrowed **for one call** and forgotten.

Draw all four as the same arrow and every later reader — including
future you — must guess the lifecycle rules. Guesses become bugs:
cascading deletes kill shared books, orphaned lines corrupt totals,
chains reach through customers (Stage 1, Lesson 05).

**Pause and predict:** for each line above, answer: *“If the left box is
deleted, what happens to the right box?”* Four different answers is the
whole lesson in embryo.

---

## 2. Concept explanation

### 2.1 The taxonomy at a glance

| Relationship | UML | Promise in one line | Lab example |
|---|---|---|---|
| **Generalization** | `A <|-- B` | B *is a* behavioral subtype of A | *(Stage 0 recap — §2.5)* |
| **Realization** | `A <|.. B` | B implements A's contract | `BookshopCatalog` → `BookStore` |
| **Composition** | `A *-- B` | A owns B's whole lifecycle; B created by A, dies with A | `Order *-- OrderLine` |
| **Aggregation** | `A o-- B` | A holds B, but B lives independently and may be shared | `BookshopCatalog o-- Book` |
| **Association** | `A --> B` | A knows B (navigable link, both may exist independently) | `Customer <-> Order` |
| **Dependency** | `A ..> B` | A *uses* B temporarily (parameter/local), holds nothing | `ReceiptGenerator ..> ReceiptFormatter` |

Read left-to-right as *decreasing commitment*: generalization promises
substitutability forever; dependency promises almost nothing beyond one
call. Weaker is not worse — it is cheaper when wrong.

### 2.2 Association: knowing, possibly both ways

An **association** is a durable knowledge link: A holds a reference to B
(as a field) and may navigate to it. Independent lifecycles on both
sides; the link itself is the relationship.

- **Unidirectional** `Customer --> Order`: only Customer navigates.
- **Bidirectional** `Customer <-> Order`: both know. Powerful — and a
  maintenance obligation: both sides must stay consistent (who updates
  whom, when). Our lab's `placeOrder`/`attachCustomer` pair exists
  precisely to keep the two sides from drifting.
- **Multiplicity** labels the allowed counts honestly:
  `Order "1" --> "1" Customer` (exactly one owner),
  `Customer "1" --> "0..*" Order` (zero or more orders).

### 2.3 Aggregation vs. composition: the lifecycle test

Both are whole–part links; they differ in **ownership and lifecycle**:

| Question | Aggregation (`o--`) | Composition (`*--`) |
|---|---|---|
| Who creates the part? | Anyone; whole merely holds it | The whole itself (`addLine` creates lines) |
| Part outlives whole? | **Yes** — removal/deletion of whole leaves part valid | **No** — part is meaningless without whole |
| Part shared between wholes? | Yes (same book, two catalogs) | No (a line belongs to one order) |
| Delete the whole ⇒ delete parts? | Never | By definition |

The **removal test** decides: *delete the whole — must the part be
destroyed/meaningless?* Yes → composition. No → aggregation (or plain
association). Our lab proves both directions by test: a removed book
immediately orders again elsewhere; order lines are never exposed as
independent objects at all.

### 2.4 Dependency: uses-a, held by nobody

A **dependency** is the weakest link: A uses B during one operation —
as a parameter, a local, a return type — and stores no reference.
`ReceiptGenerator.generate(order, formatter)` holds no formatter field;
swap formatters per call freely.

Dependencies are not "lesser" relationships; they are the most flexible
and the most common at system edges (every method parameter is one).
The design smell is the opposite mismatch: storing a dependency as a
field (making it an association) when only per-call use was needed.

### 2.5 Generalization & realization (recap, Stage 0)

- **Generalization** (`<|--`): subclass *is a* subtype (Stage 0
  Lesson 04). Strongest promise: substitutable everywhere, forever.
- **Realization** (`<|..`): a class implements an interface contract
  (Stage 0 Lesson 03/05). `BookshopCatalog` realizes `BookStore`;
  callers depend on the contract, catalogs multiply behind it.

Both are *type* relationships (about kinds), while association-family
links are about *instances* (this order, that customer). Mixing the
two families in one diagram without noticing is a classic reading error.

### 2.6 Multiplicity and labels: only real rules

Multiplicity (`1`, `0..1`, `1..*`, `0..*`) and role labels
(`Customer "1" — places → "0..*" Order`) are promises, not decoration:

- write them only when the domain enforces them (an order *must* have
  a customer once placed; a catalog *may* be empty);
- a wrong multiplicity in code is a bug with a diagram attached:
  our `Order.customer` is `0..1` before placement, `1` after — the
  diagram should say exactly that, or the code must enforce `1`.

### 2.7 Choosing: the weakest truthful link

Walk the decision flowchart in
[`diagrams/03-which-relationship.md`](./diagrams/03-which-relationship.md):

1. True behavioral subtype? → **generalization**.
2. Created and lifecycle-owned by the whole? → **composition**.
3. Held across operations, part independent/shared? → **aggregation**
   (association with whole–part flavor).
4. Known/handled durably, neither owns the other? → **association**.
5. Used only during a call? → **dependency**.
6. None of the above? → **no relationship** — coincidence is not coupling.

When torn between two, choose the weaker: it keeps options open and
ripples less when the model evolves (Stage 1, Lesson 06's budget rule).

### 2.8 What classification does not solve

- Naming links does not assign responsibilities: a composition link
  still needs a Creator decision (who creates parts — Lesson 02 of
  Stage 1).
- UML diamonds are *claims*: drawing `*--` for externally supplied,
  shareable parts misstates lifecycle (Stage 0, Lesson 06's warning).
- Multiplicity in a diagram enforces nothing by itself — code/tests do.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/bookshop/`](./examples/bookshop/README.md). One model, four
relationship kinds, each exercised by a test that *attacks the wrong
lifecycle assumption*.

### Step A — Aggregation: catalog holds books it does not own

```typescript
export class BookshopCatalog implements BookStore {
  #books: Book[] = [];

  public addBook(book: Book): void {
    // duplicate ISBN rejected; the BOOK is never copied or owned
  }

  /** The book survives removal — aggregation proof in one method. */
  public removeBook(isbn: string): Book | undefined {
    const index = this.#books.findIndex(/* ... */);
    if (index === -1) return undefined;
    return this.#books.splice(index, 1)[0];
  }
}
```

### Step B — Composition: order creates and owns its lines

```typescript
export class Order {
  #lines: OrderLine[] = []; // internal type — callers never construct lines

  /** The whole creates its parts (Creator = the composition owner). */
  public addLine(book: Book, quantity = 1): void {
    // guards, then merge-or-create a line owned by this order
  }

  public get lines(): readonly OrderLineView[] {
    return this.#lines.map((line) => ({ /* snapshot copy */ }));
  }
}
```

Note the asymmetry the tests prove: removing a *book* from a catalog
returns a living book; removing a *line* from an order destroys a part
that has no meaning anywhere else. Same “remove” verb, opposite
lifecycle promises — that is the taxonomy earning its keep.

### Step C — Association: customer ↔ order, kept consistent

```typescript
export class Customer {
  #orders: Order[] = [];

  public placeOrder(order: Order): void {
    order.attachCustomer(this); // Order links back via registerOrder
  }
}

export class Order {
  #customer: Customer | undefined;

  public attachCustomer(customer: Customer): void {
    if (this.#customer === customer) return; // idempotent
    if (this.#customer !== undefined) {
      throw new Error(`Order "${this.#reference}" already belongs to a customer.`);
    }
    this.#customer = customer;
    customer.registerOrder(this);
  }
}
```

Bidirectional navigation is legitimate — *because* one place
(`placeOrder`/`attachCustomer`) maintains both sides atomically.

### Step D — Dependency: a formatter borrowed per call

```typescript
export class ReceiptGenerator {
  // No fields. Nothing held between calls.
  public generate(order: Order, formatter: ReceiptFormatter): string {
    if (formatter == null) throw new Error("A receipt formatter is required.");
    return formatter.format(order);
  }
}
```

**Read the class diagram as:** "solid diamond = composition
(order owns lines for life); hollow diamond = aggregation (catalog
holds independent books); plain arrows = associations with
multiplicities; dashed realization = contract implementation."
The per-call dependency is drawn as a sequence in
[`diagrams/02-dependency-sequence.md`](./diagrams/02-dependency-sequence.md).

```mermaid
classDiagram
    class Book {
        +String isbn
        +String title
        +number price
    }
    class BookshopCatalog {
        -Book[] books
        +addBook(book) void
        +findByIsbn(isbn) Book
        +removeBook(isbn) Book
    }
    class BookStore {
        <<interface>>
        +addBook(book) void
        +findByIsbn(isbn) Book
    }
    class Order {
        -OrderLine[] lines
        -Customer customer
        +addLine(book, quantity) void
        +subtotal number
    }
    class OrderLine {
        +Book book
        +int quantity
    }
    class Customer {
        -Order[] orders
        +placeOrder(order) void
    }
    BookshopCatalog o-- Book : catalogues
    BookStore <|.. BookshopCatalog
    Order *-- OrderLine : owns for life
    OrderLine --> Book : references
    Customer "1" --> "0..*" Order : places
    Order "0..1" --> "1" Customer : belongs to
```

---

## 4. Alternatives and trade-offs

| Choice (for a given link) | Gains | Costs | Verdict here |
|---|---|---|---|
| Composition where aggregation fits | Strong encapsulation of structure | Destroys shared parts' independence; deletion cascades lie | Wrong for catalog–book |
| Aggregation where composition fits | Parts look reusable | Orphaned lines, meaning-free parts floating in the system | Wrong for order–line |
| Association (held field) where dependency fits | Convenience: never pass it again | Permanent coupling for a one-call need; swap becomes surgery | Wrong for the formatter |
| **Chosen:** weakest truthful link per pair | Lifecycle promises match tests; swaps/removals behave per type | Classification discipline up front; bidirectional links need upkeep | Chosen for this lesson |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `Book(isbn, title, price)` — validated facts, independent lifecycle.
2. `BookshopCatalog` (realizing `BookStore`): add/find/remove with
   duplicate rejection; removal returns the living book.
3. `Order`: internal lines created only via `addLine` (merge by book),
   snapshot `lines`, `removeLine`, computed `subtotal`.
4. `Customer.placeOrder(order)`: bidirectional link maintenance,
   one-customer-per-order enforcement, idempotent re-placement.
5. `ReceiptGenerator.generate(order, formatter)`: stateless dependency
   use with per-call formatter; plain-text default formatter.

Build it in small steps:

1. **Classify first.** For each pair in §1, run §2.7's flowchart on
   paper before coding. Predict each removal test's outcome.
2. **Aggregation proof.** Catalog remove → book used in a new order.
3. **Composition proof.** Line snapshots are copies; no line object in
   callers' hands can affect the order.
4. **Association upkeep.** Place → both sides linked; steal attempt →
   refused; place twice → still one entry.
5. **Dependency proof.** Same generator, two formatters, consecutive
   calls — no state between them.

Final design: [`examples/bookshop/src/order.ts`](./examples/bookshop/src/order.ts)
(plus `book.ts`, `book-store.ts`, `customer.ts`,
`receipt-formatter.ts`, `receipt-generator.ts`) with tests in
[`examples/bookshop/tests/bookshop.test.ts`](./examples/bookshop/tests/bookshop.test.ts).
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

| Relationship | Proof |
|---|---|
| Aggregation | catalog remove returns the *same living book*, immediately orderable elsewhere; catalog list copy cannot corrupt size |
| Composition | lines created only via `addLine`; snapshots are copies (`subtotal` immune); merge-by-book; whole-line removal |
| Association (bidirectional) | `placeOrder` links both sides; idempotent re-place; cross-customer steal refused with both sides unchanged; independent customers |
| Dependency | generator formats through two different formatters with no carried state; null order/formatter refused per call |
| Realization | catalog used through the `BookStore` contract type in tests |

Edge cases deliberately covered: duplicate ISBNs, removing missing
books/lines (`undefined`/`false`, no throw — the contract says so),
blank keys everywhere. Not tested: deletion cascades in a database
(Stage 2 Lesson 02 territory: cardinality & lifecycle in storage).

---

## 7. Design decisions and notes

- **Decision made:** catalog–book = aggregation (shared, independent);
  order–line = composition (created/owned/destroyed by the whole);
  customer–order = bidirectional association with single-link upkeep;
  generator–formatter = per-call dependency; catalog realizes `BookStore`.
- **Alternatives rejected:** diamond-less "everything is association"
  drawing (lifecycle guesses become bugs), composition for catalogs
  (kills shared books), held formatter field (permanent coupling for a
  per-call need) — reasons in §4.
- **Local note:** [001-bookshop-relationships](./design-decisions/001-bookshop-relationships.md)
- **Design review in one breath:** for every arrow, answer “delete the
  left box — what happens to the right?” If the room cannot answer in
  one sentence, the relationship type is not yet chosen.

---

## 8. Common mistakes / code smells

- **Diamond inflation.** `*--` everywhere because "has-a feels like
  ownership": deletion cascades and exclusivity are claimed where none
  exist — shared parts break.
- **Aggregation amnesia.** Treating catalog-held books as order lines:
  deleting the catalog "deletes" books other shops still sell.
- **Association drift.** Bidirectional links updated on one side only —
  customer lists an order that disowns them. One link-maintenance home (§3C).
- **Dependency stored as association.** A formatter field on a
  stateless generator: permanent coupling, swap requires mutation.
- **Multiplicity theater.** `1..*` labels nobody enforces, or real
  rules (`1` customer per placed order) left undrawn and untested.
- **Generalization for holding.** Extending a class merely to reach
  its fields — type relationships are subtype promises, not storage.
- **No-relationship blindness.** Drawing links for every noun pair in
  requirements (Stage 1 Lesson 01's filter applies: most pairs are not
  relationships until a responsibility demands one).

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. Delete the catalog: what happens to its books? Delete the order:
   what happens to its lines? Name both relationship types.
   <details><summary>Answer</summary>Books survive (aggregation —
   independent lifecycle). Lines are meaningless/destroyed with the
   order (composition — owned lifecycle).</details>
2. `ReceiptGenerator` takes a formatter per call and stores none.
   Which link type, and what would change if it became a field?
   <details><summary>Answer</summary>Dependency (Uses-A). A field makes
   it a held association: permanent coupling, swaps need mutation
   instead of a different argument.</details>
3. Why does `placeOrder` exist on `Customer` instead of letting
   callers set both sides?
   <details><summary>Answer</summary>Bidirectional consistency needs
   one maintenance home: order attaches (once-only, steal-proof) and
   registers itself back — both sides can never drift via the API.</details>
4. A book sits in two catalogs at once. Which type allows it, which
   forbids it, and how does the diagram differ?
   <details><summary>Answer</summary>Aggregation allows sharing
   (hollow diamond). Composition forbids it (filled diamond: part
   belongs to one whole for life).</details>
5. Small modification: lines may now be *sold separately* as lists.
   Relationship change in one sentence?
   <details><summary>Answer</summary>Lines gain independent life →
   reclassify order→list as aggregation (or promote lines to their own
   aggregate); the filled diamond must go.</details>

Then do the exercise:
[01-football-match](./exercises/01-football-match.md) — classify every
link in a match model. Its complete reference solution is always in
[`solutions/`](../../../solutions/02-relationships-and-dependencies/01-relationship-types/01-football-match/README.md).

---

## 10. Further reading and references

- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  every arrow used in §3, defined
- [Glossary](../../../docs/glossary/glossary.md) — aggregation,
  composition (UML), association, dependency rows
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous stage: [Stage 1 Lesson 06 — Design for Change](../../01-object-oriented-design/06-design-for-change/README.md)
- Next lesson: [02-cardinality-and-lifecycle](../02-cardinality-and-lifecycle/README.md)

## Completion check

- [ ] I can classify any pair with the §2.7 flowchart, out loud.
- [ ] I can prove aggregation vs. composition by a removal test.
- [ ] I understand bidirectional-link upkeep and its failure modes.
- [ ] I ran the tests and can explain the shared-book proof.
- [ ] I reviewed multiplicity honesty in diagrams I draw.
- [ ] I completed the exercise without copying the bookshop solution.
