# Lesson: Encapsulation

Encapsulation: hiding internal state, protecting invariants, defensive
copies, and exposing behavior instead of mutable data.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

> Sharing the *contract* side of hiding (public interface vs.
> implementation, swappable implementations) is the **next** lesson:
> Abstraction. This lesson is only about protecting state.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/02-encapsulation/`
- **Prerequisites:** [Lesson 01 — Classes and Objects](../01-classes-and-objects/README.md).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- explain encapsulation as *state hidden, changes only through behavior*;
- protect invariants so invalid objects cannot be made from outside;
- spot leaky references (returned internal arrays/objects) on sight;
- choose defensive copies vs. computed views vs. behavior-only access;
- distinguish compile-time privacy (`private`, `readonly`) from run-time
  privacy (`#` fields) in TypeScript.

---

## 1. Problem / motivation

Lesson 01 gave `BankAccount` a private-set balance. Now a requirement:
**each account needs a transaction history** — a list. The quick version:

```typescript
export class Account {
  public balance = 100;
  public history: string[] = []; // public field, easy to reach

  public deposit(amount: number): void {
    this.balance += amount;
    this.history.push(`deposited ${amount}`);
  }
}
```

Watch what any caller can do without touching `deposit`:

```typescript
account.history.push("deposited 1000000"); // fake history, balance still 100
account.history.length = 0;                // erase every record
account.balance = -50;                     // the core rule is bypassed too
```

In one sentence: **the moment state is reachable from outside, the
class's invariants ("history matches the balance", "balance never
negative") stop being guarantees** — methods that check rules are
useless if the data they guard can be edited around them.

The same pain lives in any object holding a list: a shopping cart's
lines, a playlist's songs, a deck's cards. This lesson's example is a
**shopping cart**, because its rules — valid prices, whole quantities,
a total that always matches its lines — are easy to see and easy to break.

**Pause and predict:** if a cart's `lines` getter returned the actual
internal array, write one line of caller code that makes `cart.total`
stop matching its lines.

---

## 2. Concept explanation

### 2.1 Encapsulation: invariant protection by ownership

**Encapsulation** means an object keeps its internal state private and
offers *behavior* (methods) as the only way to change that state. The
payoff is **invariants** — rules that hold for every valid object at
all times. For our cart:

- every line name is non-blank;
- every `unitPrice` is finite and `>= 0`;
- every `quantity` is a positive whole number;
- a repeated item at a different price is rejected, never silently repriced;
- `total` always equals the sum of lines (it is computed, never stored).

Those promises hold only if *all* state changes pass through the
methods that check them. One public field or leaky getter voids them.

### 2.2 The leak: returning your insides

The most common encapsulation failure is not a public field — it is a
getter that hands out the real internal collection:

```typescript
// BROKEN: looks private, leaks everything.
public get lines() {
  return this.#lines; // caller can push, splice, edit quantities...
}
```

Callers obtained a reference to the cart's actual list; every guard in
`addItem` is now optional decoration. The fix is §2.3: hand out
**copies** (snapshots) for inspection, never the stored reference.

### 2.3 Defensive copies and computed views

Two safe inspection styles, both used by the cart:

- **Snapshot copies:** `lines` maps every internal line to a fresh
  object in a fresh array. Callers may inspect freely; mutating the
  snapshot cannot reach the cart (the tests attack this directly).
- **Computed views:** `total` and `totalItems` are calculated from
  state on each access. There is no stored total to desynchronize,
  and no setter exists to assign one.

Rule of thumb: *expose inspection, never mutation reach.* Copies on
the way out (and care with references on the way in) are the working
mechanism behind that rule.

### 2.4 Three kinds of "private" in TypeScript

| Tool | Enforced when | Cart example |
|---|---|---|
| `private` / `protected` keywords | Compile time only — erased from the output JavaScript | A `private` field is still reachable at run time via a cast |
| `readonly` | Compile time only | Snapshot `CartLine` properties cannot be reassigned *by honest TypeScript* |
| `#field` | **Run time** (real JavaScript) | `#lines` — genuinely unreachable from outside the class |

Encapsulation in TypeScript therefore has two layers, and a good
designer knows which layer guards each rule. `#lines` + copy-out
getters protect invariants even against casts and plain-JavaScript
callers; `readonly` documents intent to honest callers. (The next
lesson, Abstraction, builds the contract layer on top of this.)

### 2.5 Behavior vs. data exposure

Encapsulation decides *how* callers may touch state:

- **Mutation exposure** (public fields, setters): callers change state
  directly — invariants die. Avoid for domain state.
- **Inspection exposure** (getters, snapshots, computed views):
  callers read safely. This is the cart's `lines`/`total`/`summary`.
- **Behavior-only change** (methods with guards): the only door for
  mutation. `addItem`/`removeItem` check every invariant first.

A class whose only public surface is fields-plus-setters is not
encapsulated, however many `private` keywords decorate its internals.

### 2.6 What encapsulation does not solve

- It does not design the public contract: *which* operations and
  views to offer is the next lesson (Abstraction), deepened in Stage 1.
- `private` fields with public getters for everything is exposure in
  costume — hiding is about *control*, not keyword cosmetics.
- It does not replace validation: methods must still check inputs
  (`Number.isFinite`, whole quantities) at every state change.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/shopping-cart/`](./examples/shopping-cart/README.md).

### Step A — Hidden state, copy-out inspection

```typescript
export class ShoppingCart {
  // Runtime-private: never handed out by reference.
  #lines: MutableLine[] = [];

  /** Defensive copies — safe for callers to inspect. */
  public get lines(): readonly CartLine[] {
    return this.#lines.map((line) => ({
      name: line.name,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
    }));
  }

  /** Computed from state; cannot be assigned, cannot desync. */
  public get total(): number {
    return this.#lines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
  }
}
```

### Step B — Guarded behavior is the only mutation door

```typescript
public addItem(name: string, unitPrice: number, quantity = 1): void {
  const cleanName = name.trim();

  if (cleanName.length === 0) {
    throw new Error("Item name must not be blank.");
  }
  if (!Number.isFinite(unitPrice) || unitPrice < 0) {
    throw new RangeError("Unit price must be a finite number >= 0.");
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new RangeError("Quantity must be a positive whole number.");
  }

  const existing = this.#lines.find((line) => line.name === cleanName);
  if (existing !== undefined) {
    if (existing.unitPrice !== unitPrice) {
      throw new Error(
        `Item "${cleanName}" is already in the cart at a different price.`,
      );
    }
    existing.quantity += quantity;
    return;
  }

  this.#lines.push({ name: cleanName, unitPrice, quantity });
}
```

Every rejection throws *before* mutation — a failed `addItem` leaves
the cart byte-for-byte identical. `removeItem` mirrors the shape.

### Step C — Using the cart safely

```typescript
const cart = new ShoppingCart();
cart.addItem("Notebook", 10, 2);
cart.addItem("Pen", 2.5, 4);

cart.total;        // 30 — always matches the lines, by construction
cart.summary();    // readable view, built without exposing state
// cart.lines[0].quantity = 999  → edits a copy; the cart never notices
```

**Read the class diagram as:** "state is private implementation; the
public surface is guarded behavior plus copy/computed inspection
views. No path from outside reaches `#lines`." (Interaction and
lifecycle diagrams live in [`diagrams/`](./diagrams/README.md).)

```mermaid
classDiagram
    class ShoppingCart {
        -_createdCount$
        -MutableLine[] lines
        +int createdCount
        +CartLine[] lines
        +number total
        +int totalItems
        +addItem(name, unitPrice, quantity) void
        +removeItem(name) void
        +summary() String
    }
    class CartLine {
        <<interface>>
        +readonly String name
        +readonly number unitPrice
        +readonly int quantity
    }
    ShoppingCart --> CartLine : returns copies of
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Public `lines` field | Simplest; callers do anything | Invariants unenforceable; total desyncs from lines | Rejected: the §1 pain |
| Getter returning the internal array | Looks encapsulated in one line | Leaks the real list — guards become optional decoration | Rejected: the classic leaky abstraction |
| **Chosen:** `#lines` + defensive-copy snapshots + computed total + guarded methods | Invariants hold against hostile callers (tests attack them); inspection stays easy | Copies cost memory per access; in-place editing of lines is impossible by design — use `addItem`/`removeItem` | Chosen for this lesson |
| Stored `total` field kept in sync by methods | O(1) total reads | A second source of truth to desync; pointless at this scale | Rejected: compute derived values when cheap |

Static counter trade-off, as in Lesson 01: it demonstrates shared class
state, at the cost of global mutable state. Learning instrumentation,
not a pattern to copy.

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `addItem(name, unitPrice, quantity = 1)`: trimmed non-blank name,
   finite price `>= 0`, positive whole quantity; merges same-name
   same-price adds; rejects same-name different-price.
2. `removeItem(name)`: whole-line removal; blank/missing rejected.
3. Read-only inspection: `lines` (defensive copies), computed
   `total`/`totalItems`, `summary()` — none assignable from outside.
4. Every rejection leaves the cart unchanged.

Build it in small steps:

1. **Shape first.** Hidden `#lines`, copy-getter, computed total.
   Predict what a caller breaks with (a) a public field, (b) a getter
   returning `#lines`, (c) your copy-getter.
2. **Guards in `addItem`.** Validate before touching state.
   *Pause:* after two rejected adds, what should `totalItems` be?
3. **Merge rule.** Same name + same price grows quantity; different
   price throws. Predict the cart after a rejected reprice.
4. **`removeItem`.** Mirror the guard shape.
5. **Snapshot attack.** Edit a returned copy and push a fake line.
   Predict `cart.total` — then run the test that proves it.

Final design: [`examples/shopping-cart/src/shopping-cart.ts`](./examples/shopping-cart/src/shopping-cart.ts)
with tests in
[`examples/shopping-cart/tests/shopping-cart.test.ts`](./examples/shopping-cart/tests/shopping-cart.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **23 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Encapsulation idea | Test(s) |
|---|---|
| Computed views | empty start; valid adds compute `total`/`totalItems` |
| Guarded mutation | blank name, negative/`NaN`/`Infinity` price, zero/negative/fractional/NaN quantity → throws, cart unchanged |
| Merge invariant | same-name same-price merges; different price rejected unchanged |
| Removal guards | existing removal updates views; missing/blank/empty-cart removal throws unchanged |
| No leaky references | mutating returned copies (edit + push fake) leaves cart untouched; fresh copies each access |
| No outside setter | assigning `total` throws `TypeError` at run time |
| Per-object state | adding to one cart does not change another |

Edge cases deliberately covered: whitespace-only names, zero price is
legal (free item — only *negative* is rejected), quantity `1.5`/`NaN`.
Not tested: concurrent access (single-threaded here), persistence.

---

## 7. Design decisions and notes

- **Decision made:** `#lines` runtime-private; `lines` returns
  defensive copies; `total`/`totalItems` computed; all mutation
  through guarded `addItem`/`removeItem`; rejections never mutate.
- **Alternatives rejected:** public field, leaky internal-reference
  getter, stored total — reasons in §4.
- **Local note:** [001-cart-encapsulation-design](./design-decisions/001-cart-encapsulation-design.md)
- **Design review in one breath:** invariants are enforced by the
  owner, inspection stays convenient, and the one questionable point
  remains the static counter — global mutable state to justify or remove.

---

## 8. Common mistakes / code smells

- **The leaky getter.** `return this.#lines;` looks private but hands
  out the real list. Return copies or computed results, never the
  stored reference.
- **Trusting `readonly`/`private` at run time.** Compile-time only;
  casts ignore them. Runtime invariants need `#` fields + guards.
- **Shallow protection.** A `readonly` array of mutable objects still
  lets callers edit the objects. Copy on the way out (mind copies on
  the way in, too).
- **Setters for everything.** A setter per field is a public field
  with extra steps. Expose behavior that checks rules.
- **Storing derived values.** A stored `total` can desync. Compute
  derived values from protected state when cheap.
- **Silent repair.** Quietly ignoring a bad quantity hides bugs.
  Reject loudly, change nothing.
- **Hiding too much.** Callers legitimately need inspection (receipts,
  summaries): provide read-only views. Encapsulation is controlled
  exposure, not secrecy.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. A caller edits `cart.lines[0].quantity` (via a cast). Does
   `cart.total` change? Which decision prevents it?
   <details><summary>Answer</summary>No. `lines` returns defensive
   copies disconnected from `#lines`, so editing a copy cannot reach
   the cart's state.</details>
2. Why is returning `this.#lines` broken even though `#lines` is private?
   <details><summary>Answer</summary>The getter hands out the real
   reference: callers can push, splice, and edit lines directly,
   bypassing every guard and invariant.</details>
3. `private` keyword vs. `#field` — what is the enforcement difference?
   <details><summary>Answer</summary>`private` is compiler-checked and
   erased (no run-time protection); `#` fields are real JavaScript,
   enforced while the program runs.</details>
4. Why is `total` a getter computation rather than a stored field?
   <details><summary>Answer</summary>Computed-from-state cannot
   desync. A stored total is a second source of truth that any
   mutation path must remember to update.</details>
5. Small modification: callers need to *replace* a line's quantity.
   Encapsulated answer — new door or open the wall?
   <details><summary>Answer</summary>A guarded behavior method (e.g.
   `setQuantity(name, qty)` validating whole `> 0` and existence).
   Mutation enters through a door that checks rules — never by
   exposing the list.</details>

Then do the exercise:
[01-flashcard-deck](./exercises/01-flashcard-deck.md) — hide a card list
the same way. Its complete reference solution is always in
[`solutions/`](../../../solutions/00-oop-foundations/02-encapsulation/01-flashcard-deck/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)
  — visibility, `#private` fields, accessors, `readonly`
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  reading private members in §3
- [Glossary](../../../docs/glossary/glossary.md) — encapsulation,
  invariant, state
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [01-classes-and-objects](../01-classes-and-objects/README.md)
- Next lesson: [03-abstraction](../03-abstraction/README.md) — the
  contract side of hiding: public interface vs. implementation

## Completion check

- [ ] I can explain the motivation (public collections void invariants).
- [ ] I can implement hidden state with guarded behavior and copy-out views.
- [ ] I can distinguish compile-time vs. run-time privacy in TypeScript.
- [ ] I ran the tests and can explain the snapshot-attack proof.
- [ ] I reviewed leaky-getter and stored-total trade-offs.
- [ ] I completed the exercise without copying the cart solution.
