# Lesson: Encapsulation and Abstraction

Encapsulation and abstraction: information hiding, public interface vs.
implementation, behavior vs. data exposure, protected state, invariants.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/02-encapsulation-and-abstraction/`
- **Prerequisites:** [Lesson 01 — Classes and Objects](../01-classes-and-objects/README.md)
  (class vs. object, state, behavior, identity, instance vs. static).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- explain encapsulation as *hiding state and exposing behavior*, not just typing `private`;
- tell a class's public interface from its hidden implementation;
- spot a "leaky" getter that hands out internal state and breaks invariants;
- choose between exposing data, computed read-only views, and behavior;
- change a class's internal storage without breaking its callers.

---

## 1. Problem / motivation

Lesson 01 gave `BankAccount` a private-set balance and rule-checking
methods. Now a new requirement arrives: **each account needs a transaction
history** — a list of deposits and withdrawals. The quick version:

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

Watch what breaks, without touching `deposit` at all:

```typescript
const account = new Account();
account.history.push("deposited 1000000"); // fake history, balance still 100
account.history.length = 0;                // erase every record
account.balance = -50;                     // the old rule is bypassed too
```

The pain, in one sentence: **the moment a collection (or the balance
itself) is public, the class no longer protects its own invariants** —
"history matches the balance", "balance is never negative" — because
anyone can edit the internals directly. Methods that check rules are
useless if the data they guard is reachable from outside.

The same pain appears in any object with a list inside: a shopping cart's
lines, a playlist's songs, a deck's cards. This lesson's example uses a
**shopping cart**, because a cart's rules (valid prices, whole quantities,
a total that always matches its lines) are easy to see and easy to break.

**Pause and predict:** if `cart.lines` returned the cart's actual internal
array, write one line of caller code that makes `cart.total` stop matching
its lines. (Hold that thought — §3 shows the fix.)

---

## 2. Concept explanation

### 2.1 Encapsulation: hide state, expose behavior

**Encapsulation** means an object keeps its internal state private and
offers *behavior* (methods) as the only way to change that state. The
class then guarantees its **invariants** — rules that are always true for
every valid object, such as "every line has a finite price ≥ 0 and a
whole quantity > 0" and "the total always equals the sum of the lines".

Encapsulation is not the `private` keyword. It is the design rule:
*outside code must go through the class's behavior to affect its state.*

### 2.2 Information hiding: the public interface vs. the implementation

Every well-encapsulated class has two faces:

- **Public interface** — what callers may rely on: here `addItem`,
  `removeItem`, `lines`, `total`, `totalItems`, `summary`, `createdCount`.
  Names, parameter types, return types, and thrown errors are the contract.
- **Implementation** — what callers must *not* depend on: the `#lines`
  array, how merging works internally, how `summary` is formatted.

Because of this split, we can rewrite the inside (array today, a `Map`
keyed by name tomorrow) without changing a single caller — as long as the
interface and behavior stay the same. That freedom is the payoff.

### 2.3 Behavior vs. data exposure

There is a spectrum of "how much data do we show?":

| Style | Example | Encapsulation effect |
|---|---|---|
| Live internal reference | `get lines() { return this.#lines; }` | **Broken.** Callers can edit, push, and splice the real list. |
| Public mutable field | `public lines: CartItem[]` | **Broken.** Same problem, plus callers can replace the whole list. |
| Read-only computed views | `get total()`, `get lines()` returning **copies** | Safe: callers can inspect, cannot reach in. |
| Behavior only | `summary()` | Safest and most abstract: callers ask for a result, never see representation. |

Good design usually mixes the last two: expose *inspection* data as
read-only snapshots, and expose *change* only as behavior.

### 2.4 Protected state: invariants live with the class

An invariant is a promise the class makes forever, e.g. for the cart:

- every line name is non-blank;
- every `unitPrice` is finite and `>= 0`;
- every `quantity` is a positive whole number;
- the same name at a different price never silently reprices a line;
- `total` always matches the lines (it is computed, never stored).

Those promises hold only if *all* state changes pass through the methods
that check them. One public field or leaky getter, and the promise is void.

### 2.5 TypeScript specifics: three kinds of "private"

TypeScript gives three different tools, and they enforce different things:

| Tool | Enforced when | Lesson example |
|---|---|---|
| `private` / `protected` keywords | Compile time only — erased from the output JavaScript | A `private` field is still reachable at run time via a cast |
| `readonly` | Compile time only | `readonly` snapshot properties on `CartLine` |
| `#field` | **Run time** (real JavaScript) | `#lines` — genuinely unreachable from outside |

Our cart stores state in `#lines` and hands out **defensive copies**:
fresh objects in a fresh array on every `lines` access. Mutating a
returned copy is harmless because it is not connected to the cart.
(Shallow `readonly` alone would not achieve this: `readonly` stops
reassignment of the property, not mutation of the objects inside.)

### 2.6 What encapsulation does not solve

- It does not make a bad interface good. Hiding state behind fifty
  trivial getters/setters is exposure wearing a disguise.
- It does not mean "hide everything": inspection views like `total`
  are legitimate public interface.
- An `interface` keyword is not required for abstraction. Abstraction
  here is *design-level* (hide the representation); a TypeScript
  `interface` type is one tool that can express a contract, taught
  properly in later stages.
- It does not replace validation: methods must still check inputs
  (`Number.isFinite`, whole quantities) every time state changes.

### 2.7 Brief note: implementation hiding in other styles

The same idea appears as "data classes with public fields" in quick
scripts (fast to write, no protection) and as strict encapsulation in
domain objects (safer, slightly more code). This curriculum chooses the
second for domain objects, and shows the first only as the rejected
alternative — see §4.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/shopping-cart/`](./examples/shopping-cart/README.md). Below are
its pieces in teaching order.

### Step A — The public interface, with the state hidden

```typescript
export interface CartLine {
  readonly name: string;
  readonly unitPrice: number;
  readonly quantity: number;
}

export class ShoppingCart {
  private static _createdCount = 0;

  public static get createdCount(): number {
    return ShoppingCart._createdCount;
  }

  // Hidden implementation: runtime-private, never handed out.
  #lines: MutableLine[] = [];

  public get lines(): readonly CartLine[] {
    return this.#lines.map((line) => ({
      name: line.name,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
    }));
  }

  public get total(): number {
    return this.#lines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
  }
}
```

Decision to notice: `lines` **copies** every line into a fresh object in a
fresh array. And `total` is *computed* from state on each access, so it
can never disagree with the lines — there is no stored total to corrupt.

### Step B — Behavior that protects the invariants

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

Decision to notice: every rejection throws *before* any mutation, so a
failed `addItem` leaves the cart byte-for-byte identical. The
different-price case is rejected rather than silently repricing — a
surprising change should be loud, not quiet.

`removeItem(name)` follows the same shape: blank name → `Error`, missing
item → `Error`, both before any change.

### Step C — Abstraction in action: ask for a result, not the representation

```typescript
public summary(): string {
  if (this.#lines.length === 0) {
    return "Cart is empty.";
  }

  const rows = this.#lines.map(
    (line) => `${line.quantity} x ${line.name} @ ${line.unitPrice}`,
  );

  return [...rows, `Total: ${this.total}`].join("\n");
}
```

Callers can display a cart with `cart.summary()` without knowing lines
are stored in an array at all. If storage later becomes a `Map`, every
caller keeps working — that is abstraction paying rent.

### Using the class

```typescript
const cart = new ShoppingCart();
cart.addItem("Notebook", 10, 2);
cart.addItem("Pen", 2.5, 4);
cart.addItem("Pen", 2.5, 1); // merges: Pen quantity is now 5

console.log(cart.total);     // 32.5
console.log(cart.summary()); // lines + total, internals hidden

const snapshot = cart.lines;
snapshot[0]!.quantity;       // inspecting a copy is fine and harmless
```

**Read the class diagram as:** "the public interface is the methods and
getters. The line list is private implementation. Callers receive
`CartLine` snapshots — copies — never the stored lines themselves."
(The interaction and lifecycle diagrams live in
[`diagrams/`](./diagrams/README.md).)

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
| Public `lines` field | Simplest possible; callers can do anything | Invariants unenforceable; total desyncs from lines; storage is leaked into every caller | Rejected: this is the §1 pain |
| `lines` getter returning the internal array | Looks encapsulated; one-line "fix" | Still leaks: callers push/splice/edit the real list. `readonly` typing stops honest callers, not casts or run-time misuse | Rejected: the classic leaky abstraction |
| **Chosen:** `#lines` + defensive-copy snapshots + computed total + behavior methods | Invariants always hold; storage can change freely; inspection stays easy | Copies cost a little memory per access; callers cannot (by design) edit lines in place — they must use `addItem`/`removeItem` | Chosen for this lesson |
| Internal `Map<string, MutableLine>` instead of an array | O(1) lookup by name when carts grow large | Slightly more complex code; iteration order must be managed | Right evolution *later*, when size demands it — the point is callers would never know |

Static counter trade-off, as in Lesson 01: it demonstrates shared class
state, at the cost of global mutable state. Learning instrumentation,
not a pattern to copy.

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `addItem(name, unitPrice, quantity = 1)`: trims and requires a
   non-blank name, a finite price `>= 0`, and a positive whole quantity;
   merges same-name same-price adds; rejects same-name different-price.
2. `removeItem(name)`: removes a whole line; rejects blank/missing names.
3. Read-only inspection: `lines` (defensive copies), `total`,
   `totalItems`, `summary()` — none of them assignable from outside.
4. Every rejection leaves the cart unchanged.
5. Static `createdCount` demo, as in Lesson 01.

Build it in small steps — try each step yourself before checking the lab code:

1. **Shape first.** Write the hidden `#lines`, the `lines` copy-getter,
   and computed `total`. Predict: what can a caller break with each of
   (a) a public field, (b) a getter returning `#lines` directly,
   (c) your copy-getter?
2. **Guards in `addItem`.** Validate *before* touching state.
   *Pause:* after two rejected adds, what should `totalItems` be?
3. **Merge rule.** Same name, same price → quantity grows. Same name,
   different price → throw. Predict the cart after a rejected reprice.
4. **`removeItem`.** Mirror the guard shape; splice only after checks.
5. **Snapshot test.** Mutate a returned copy hard (edit a quantity, push
   a fake line). Predict `cart.total` afterwards — then run the test.

Final design: [`examples/shopping-cart/src/shopping-cart.ts`](./examples/shopping-cart/src/shopping-cart.ts)
with tests in
[`examples/shopping-cart/tests/shopping-cart.test.ts`](./examples/shopping-cart/tests/shopping-cart.test.ts).
Run them from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time, in this environment (Node `v24.15.0`,
npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2`): **23 tests passed,
0 failed**, and `tsc --noEmit` reported no errors. Re-run it yourself —
do not trust this sentence.

---

## 6. Tests

Tests assert observable behavior through the public API, written as plain
behavior sentences with Vitest's `describe`/`it`. Each concept from §2 has
proof:

| Concept | Test(s) |
|---|---|
| Empty start / computed views | “starts empty with a zero total” |
| Behavior + invariants on add | valid add computes `total`/`totalItems`; merge rule; different-price rejection leaves cart unchanged |
| Input invariants | blank name, negative/`NaN`/`Infinity` price, zero/negative/fractional/NaN quantity → throws, cart unchanged |
| Behavior on remove | remove updates views; missing/blank/empty-cart removal → throws, unchanged |
| No leaky references | mutating returned copies (edit + push fake) leaves cart untouched; fresh copies each access (`not.toBe`) |
| No outside setter | assigning `total` throws `TypeError` at run time |
| Per-object state | adding to one cart does not change another |
| Abstraction | `summary()` format from state, internals never exposed |
| Static shared state | `createdCount` increases per creation |

Edge cases deliberately covered: whitespace-only names, zero price is
allowed (a free item is legal — only *negative* is rejected), quantity
`1.5` and `NaN`, removing the only line back to empty. Not tested
(honestly out of scope): duplicate-name storage policy beyond the merge
rule, and concurrent access (single-threaded here).

---

## 7. Design decisions and notes

- **Decision made:** `#lines` runtime-private; `lines` returns defensive
  copies; `total`/`totalItems` computed getters; all mutation through
  guarded `addItem`/`removeItem`; rejections never mutate.
- **Alternatives rejected:** public field, leaky internal-reference
  getter, premature `Map` storage — reasons in §4.
- **Local note:** [001-cart-encapsulation-design](./design-decisions/001-cart-encapsulation-design.md)
- **Design review in one breath:** responsibilities are clear (the cart
  owns its lines and their rules); coupling is low (callers depend only
  on the public interface); encapsulation is real at run time, not only
  at compile time; the one questionable point remains the static counter.

---

## 8. Common mistakes / code smells

- **The leaky getter.** `return this.#lines;` *looks* private but hands
  out the real list. If returning state, return copies (or a computed
  result), never the stored reference.
- **Trusting `readonly` / `private` at run time.** Both are compile-time
  only. Casts and plain JavaScript ignore them — protect invariants
  with `#` fields and method guards when it matters.
- **Shallow protection.** A `readonly` array of mutable objects still
  lets callers edit the objects. Copy on the way out (and be careful
  about copies on the way in, too).
- **Getters/setters for everything.** A setter per field is a public
  field with extra steps. Expose behavior that checks rules.
- **Hiding too much.** If callers truly need inspection data (receipts,
  summaries), provide read-only views — encapsulation is about
  *controlled* exposure, not secrecy.
- **Storing derived values.** A stored `total` field can desync. Where
  cheap, compute derived values from the protected state instead.
- **Silent repair.** Quietly repricing a merged item or ignoring a bad
  quantity hides bugs. Reject loudly, change nothing.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. A caller does `cart.lines[0].quantity = 999` (via a cast). Does
   `cart.total` change? Which single design decision prevents it?
   <details><summary>Answer</summary>No. `lines` returns defensive copies —
   fresh objects disconnected from the hidden `#lines` — so editing the
   copy cannot reach the cart's state.</details>
2. Why is returning `this.#lines` directly a broken design even though
   `#lines` is "private"?
   <details><summary>Answer</summary>Privacy of the field does not help if
   the getter hands out the real reference: callers could push, splice,
   or edit lines directly, bypassing every guard and invariant.</details>
3. What is the difference between the `private` keyword and a `#` field
   in TypeScript?
   <details><summary>Answer</summary>`private` is checked by the compiler
   and erased — no run-time protection. `#` fields are real JavaScript,
   enforced while the program runs.</details>
4. Name two things callers depend on, and two things they must not depend on.
   <details><summary>Answer</summary>Depend on: method names/signatures
   (`addItem(name, unitPrice, quantity)`) and behavior (merge rule,
   rejection errors). Must not depend on: that lines are stored in an
   array, or internal field names like `#lines`.</details>
5. Small modification: if storage moved from array to `Map`, which files
   would need changes — the cart, its callers, or both? Why?
   <details><summary>Answer</summary>Only the cart's implementation.
   Callers use the public interface, which is unchanged — that freedom
   is exactly what abstraction buys.</details>

Then do the exercise:
[01-flashcard-deck](./exercises/01-flashcard-deck.md) — same ideas, new
domain. Its complete reference solution is always in
[`solutions/`](../../../solutions/00-oop-foundations/02-encapsulation-and-abstraction/01-flashcard-deck/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)
  — visibility, `#private` fields, accessors, `readonly`
- [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
  — describing the snapshot shape handed to callers
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  reading the diagram in §3
- [Glossary](../../../docs/glossary/glossary.md) — encapsulation,
  abstraction, invariant, state
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [01-classes-and-objects](../01-classes-and-objects/README.md)
- Next lesson: [03-inheritance-and-polymorphism](../03-inheritance-and-polymorphism/README.md)

## Completion check

- [ ] I can explain the motivation (why public collections break invariants).
- [ ] I can implement a small encapsulated class in TypeScript (hidden
      state, guarded behavior, copy-out views).
- [ ] I can say when exposure is legitimate (read-only inspection views).
- [ ] I ran the tests and can explain what each group proves.
- [ ] I reviewed the trade-offs, including leaky getters and static counters.
- [ ] I completed the exercise without copying the shopping-cart solution.
