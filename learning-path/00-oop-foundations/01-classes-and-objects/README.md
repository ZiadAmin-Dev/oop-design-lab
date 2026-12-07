# Lesson: Classes and Objects

Classes and objects: state, behavior, identity, lifetime, mutable vs. immutable
objects, instance vs. static members, creation and initialization.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/01-classes-and-objects/`
- **Prerequisites:** basic TypeScript variables, functions, and types. No prior
  OOP design knowledge is assumed — this is the first design lesson.
- **Reference pages:**
  [glossary](../../../docs/glossary/glossary.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)

**By the end of this lesson you should be able to:**

- say what a class is, and what an object (instance) is, without mixing them up;
- point to an object's state, behavior, and identity in real code;
- explain when an object lives and when it stops being reachable;
- choose between mutable state, controlled mutation, and immutable members;
- tell instance members from static members, and say why the difference matters;
- create an object so that invalid objects cannot be born (constructor rules).

---

## 1. Problem / motivation

We need a small bank program:

- create an account for a person;
- deposit money and withdraw money;
- never let the balance go below zero;
- keep two people's accounts separate.

A first attempt without classes uses loose variables and loose functions —
note that TypeScript types alone do not save us here:

```typescript
// Sara's account
const owner1: string = "Sara";
let balance1: number = 100;

// Omar's account
const owner2: string = "Omar";
let balance2: number = 500;

function withdraw(amount: number): void {
  // Which balance should change? balance1 or balance2?
  // The function does not know. The caller must remember.
}
```

Feel the pain in this design:

1. **Data and behavior are separated.** The balance rule ("never below zero")
   does not live with the balance. Every function that touches money must
   remember to check it. Forget once, and the balance is `-50`.
2. **Accounts get mixed up.** With 2 accounts we already need `balance1` and
   `balance2`. With 200 accounts this naming trick collapses completely.
3. **Nothing owns the rule.** Any code anywhere can write
   `balance1 = -999;`. TypeScript checks the *type* (`number`), but `-999`
   is still a perfectly good number. There is no gatekeeper.

**Pause and predict:** if a new developer edits `withdraw`, how many loose
variables must they understand before they can change one line safely?

The OOP answer to this pain is not "use classes because classes are good". It
is: **put the state and the behavior that protects that state together, in one
unit, repeated once per account — an object.**

---

## 2. Concept explanation

### 2.1 Class vs. object

- A **class** is a *definition*: "an account has a number, an owner, a balance,
  and it can deposit and withdraw." The class itself is not money. It has no
  balance of its own. (One exception we meet below: static members.)
- An **object** (also called an **instance** of a class) is one real account
  created from that definition at run time. Sara's account and Omar's account
  are two objects of the same class. They share the same *shape*, but each has
  its *own state*.
- Creating an object is written with `new`:
  `const saraAccount = new BankAccount("123456", "Sara Haddad", 100);`

Think of the class as a form template and each object as one filled-in form.
The template is written once; thousands of forms can exist.

### 2.2 State

**State** is the values the object holds right now: this account's number,
owner, and current balance. State is per object — Sara's balance change does
not move Omar's balance.

### 2.3 Behavior

**Behavior** is what the object can *do* with its state: `deposit` and
`withdraw`. Behavior belongs to the same class as the state, so the rule
"balance never goes below zero" lives right next to the balance.

Good object design is behavior-oriented: we ask an account to withdraw money,
instead of reaching in and changing its number from outside.

### 2.4 Identity

Two ideas hide inside the word "identity", and this lesson keeps them apart:

- **Object identity (run time):** is this the *same object* or a different
  one? `const alias = saraAccount;` does not create a new account — it is a
  second name for the same object. Changes through `alias` are visible through
  `saraAccount`.
- **Business identity (domain):** what makes this account *this* account in
  the real world? Here, the `accountNumber`. Two accounts are different
  accounts mainly because their numbers differ, even before we look at balances.

> Honest limit of this small lab: our class does not stop anyone from creating
> two objects with the same account number. Preventing duplicates needs a
> registry or repository that knows all accounts — that is a later stage
> (Stage 6). This lesson only teaches what one object's identity means.

### 2.5 Lifetime

An object is **born** when `new` runs (more in §2.7) and **lives** while at
least one variable still refers to it. In TypeScript/JavaScript you do not
delete objects by hand; when nothing refers to an object any more, it becomes
eligible for garbage collection. We do not test garbage collection here — the
design point is simpler: an object exists because something holds a reference
to it, and two variables can hold a reference to the *same* object (the alias
case above).

### 2.6 Mutable vs. immutable

Mutability is a *spectrum*, and this one class shows the points that matter:

| Kind | In this lesson | Meaning |
|---|---|---|
| `readonly` member | `accountNumber`, `ownerName` (`readonly`) | The TypeScript compiler forbids reassignment after construction. A compile-time promise. |
| Runtime-private state | `#balance` with only a getter exposed | Changes over time, but no setter exists — outside assignment fails at run time, and only `deposit`/`withdraw` inside the class can change it. |
| Freely mutable (the danger) | A public `balance: number` field — *not* in our code | Any outside code can assign any value, including invalid ones. This is the alternative we reject in §4. |

A fully immutable *object* (forever fixed, like a money amount or a date)
is the right tool when values never change and equality is by value. That is
treated properly in Stage 6 (value objects). Here, an account genuinely
changes, so controlled mutation is the honest design.

TypeScript honesty note: `readonly` and the `private` keyword are checked by
the compiler and then erased — they do not exist at run time. A `#balance`
field is different: it is real JavaScript, enforced while the program runs.

### 2.7 Creation and initialization

Objects are created through a **constructor** — the special method named
`constructor` inside the class. The constructor is the best moment to install
*invariants*: rules that must always be true, such as "an account number has
exactly 6 digits" and "the opening balance is not negative".

Our design rule: **validate in the constructor, so an invalid object cannot
exist.** The constructor demands all three values up front — there is no way
to create a half-built account with an empty owner and fix it later.

One TypeScript/JavaScript trap worth knowing from day one: `NaN`. Comparisons
like `NaN < 0` are `false`, so a balance check written naively lets `NaN`
slip through and corrupts the state. Our constructor and methods therefore
guard with `Number.isFinite(...)`, and the tests prove it.

### 2.8 Instance vs. static members

| | Instance member | Static member |
|---|---|---|
| Belongs to | One object | The class itself |
| Copies | One copy per object | Exactly one copy, shared |
| Used as | `account.deposit(50)` | `BankAccount.createdCount` |
| Example here | `balance`, `deposit`, `withdraw` | `createdCount` (a learning demo) |

`createdCount` in our code is deliberate teaching material: `new` increments
one shared counter, so the number grows no matter *which* account you create.
That proves "static = shared by the class".

But static mutable state has real costs, which our tests make visible: the
expected count depends on other tests, so we assert "before + 2" instead of an
absolute number, and a global counter like this would not be thread-safe.
In real designs, shared mutable statics are a smell to justify carefully —
not a default tool.

### 2.9 Summary: four questions for any object

1. **Who are you?** → identity (`accountNumber`; same-object vs. new-object)
2. **What do you know now?** → state (`ownerName`, `balance`)
3. **What can you do?** → behavior (`deposit`, `withdraw`)
4. **How long do you live?** → lifetime (from `new` until no reference remains)

### 2.10 What this does not solve

- A class does not automatically mean good design. A class with a public
  mutable balance field is loose variables wearing a costume (see §4).
- This lesson does not teach inheritance, interfaces, or patterns — they are
  not needed for the problem in §1, so they stay out of scope.
- Encapsulation as a full design topic is the *next* lesson
  ([02-encapsulation-and-abstraction](../02-encapsulation-and-abstraction/README.md)).
  Here we only use its smallest idea: keep the balance changeable only through
  methods.

### 2.11 Brief note: JavaScript classes vs. TypeScript classes

Classes exist in JavaScript itself; TypeScript adds the static type layer on
top: parameter and return types, `readonly`, public/private visibility, and
`static` typing — all checked by `tsc` and erased from the output. The `#`
private fields are the opposite direction: plain JavaScript that the runtime
enforces. Knowing which layer guards a rule is part of reading TypeScript
designs honestly.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/bank-account/`](./examples/bank-account/README.md). Below are its
pieces in teaching order. Read top to bottom; each step adds one idea.

### Step A — The shape: state and static state

```typescript
export class BankAccount {
  // STATIC: belongs to the class, shared by all accounts (learning demo).
  private static _createdCount = 0;
  public static get createdCount(): number {
    return BankAccount._createdCount;
  }

  // Identity and description: fixed at creation.
  public readonly accountNumber: string;
  public readonly ownerName: string;

  // State that changes. `#balance` is private at run time;
  // the getter below exposes it read-only.
  #balance: number;

  public get balance(): number {
    return this.#balance;
  }
}
```

Decision to notice: there is **no setter** for `balance`. Outside code can
*read* the balance, but to change it must call a method — which checks the
rules. And `#balance` enforces this at run time, not only at compile time.

### Step B — Creation: the constructor installs the rules

```typescript
constructor(
  accountNumber: string,
  ownerName: string,
  openingBalance: number,
) {
  if (!/^[0-9]{6}$/.test(accountNumber)) {
    throw new Error("Account number must be exactly 6 digits.");
  }

  if (ownerName.trim().length === 0) {
    throw new Error("Owner name must not be blank.");
  }

  // Number.isFinite also rejects NaN and Infinity.
  if (!Number.isFinite(openingBalance) || openingBalance < 0) {
    throw new RangeError("Opening balance must be a finite number >= 0.");
  }

  this.accountNumber = accountNumber;
  this.ownerName = ownerName.trim();
  this.#balance = openingBalance;

  BankAccount._createdCount++; // count only successful creations
}
```

Decision to notice: validation happens *before* any assignment, and the static
counter increments last — a rejected account does not exist and is not counted.

### Step C — Behavior: methods that protect the state

```typescript
public deposit(amount: number): void {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new RangeError("Deposit amount must be a finite number > 0.");
  }
  this.#balance += amount;
}

public withdraw(amount: number): void {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new RangeError("Withdrawal amount must be a finite number > 0.");
  }

  if (amount > this.#balance) {
    throw new Error(
      "Insufficient funds: the amount is greater than the balance.",
    );
  }

  this.#balance -= amount;
}
```

Two different errors, on purpose: a non-positive or non-finite *amount* is
out of its valid range (`RangeError` — the caller passed a bad value);
"more than the balance" depends on the object's *state*, so it is a plain
`Error`. In both failure cases the balance is left unchanged — a failed
operation never leaves a half-done mess.

### Using the class

```typescript
const saraAccount = new BankAccount("123456", "Sara Haddad", 100);
const omarAccount = new BankAccount("654321", "Omar Adel", 500);

saraAccount.deposit(50);    // Sara: 150
omarAccount.withdraw(100);  // Omar: 400 — Sara is not affected

const alias = saraAccount;  // same object, second name
alias.deposit(10);          // saraAccount.balance is now 160 too

const total = BankAccount.createdCount; // static: one counter for the class
```

**Read the class diagram as:** "one definition, `BankAccount`, with three
instance properties, a constructor, two instance methods, and one static
property (`createdCount`) that belongs to the definition itself."

```mermaid
classDiagram
    class BankAccount {
        +String accountNumber
        +String ownerName
        +number balance
        +int createdCount
        +BankAccount(accountNumber, ownerName, openingBalance)
        +deposit(amount) void
        +withdraw(amount) void
    }
```

**Read the instance diagram as:** "the class is only a definition. Each `new`
creates one object with its own state. Sara's deposit cannot change Omar,
because instance state is per object — but an alias is the same object, so it
sees the same balance."

```mermaid
flowchart LR
    Def["BankAccount<br/>class = definition only"]
    Sara["saraAccount : BankAccount<br/>accountNumber = 123456<br/>balance = 100"]
    Omar["omarAccount : BankAccount<br/>accountNumber = 654321<br/>balance = 500"]
    Def -->|"new BankAccount(...)"| Sara
    Def -->|"new BankAccount(...)"| Omar
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Loose variables + free functions (§1) | Simplest possible start; fine for a throwaway script with one account | Rules live nowhere; accounts mix up; invalid state is easy | Rejected: the pain in §1 grows with every account |
| Class with a public mutable field: `public balance: number` | Maximum flexibility; any code can adjust anything | Anyone can write `account.balance = -500;` and break the core rule; the class becomes a passive data bag | Rejected: flexibility we do not need, paid for with the invariant |
| **Chosen:** `readonly` identity, `#balance` with a getter only, rule-checking methods | Invalid balances cannot be assigned from outside — the compiler guards identity, the runtime guards the balance; each object's state is independent | Outside code cannot directly fix a balance or rename an owner — every legitimate change needs a method (by design) | Chosen for this lesson |
| Fully immutable account snapshot (a plain object with `readonly` properties) | Safe to share and compare; perfect for history/after-the-fact views | Every change means a new object; wrong tool for a living account whose balance moves | Right idea, wrong job here — value objects return in Stage 6 |

Static counter trade-off, honestly stated: it makes "static = shared" visible
in tests, at the cost of global mutable state (order-dependent tests, no
thread safety). It is learning instrumentation to *question* in the design
review (§7), not a pattern to copy into real accounts.

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. A `BankAccount` class: account number (exactly 6 digits), non-blank owner
   name, opening balance that is finite and not negative.
2. `deposit(amount)` and `withdraw(amount)` reject amounts that are not
   finite and positive; `withdraw` also rejects amounts above the balance,
   leaving the balance unchanged.
3. Two accounts keep independent balances; two references to one account
   observe the same balance.
4. A static `createdCount` counts successful creations only.

Build it in small steps — try each step yourself before checking the lab code:

1. **Shape first.** Write the three properties and the `#balance` field.
   Predict: which members should be `readonly`, and what breaks if `balance`
   is a plain public field?
2. **Constructor guards.** Write the three validation checks (remember the
   `Number.isFinite` trap). Predict: what should happen to `createdCount`
   when validation fails — and why?
3. **Deposit.** Add the amount guard, then the change.
   *Pause:* after `saraAccount.deposit(50)`, what is `omarAccount.balance`?
4. **Withdraw.** Add both guards. Predict the balance after a failed
   `withdraw(1000)` on a `100` balance.
5. **Static demo.** Add `_createdCount` and increment it last in the
   constructor. *Pause:* why do the tests compare "before + 2" instead of an
   exact total?

Final design: [`examples/bank-account/src/bank-account.ts`](./examples/bank-account/src/bank-account.ts)
with tests in
[`examples/bank-account/tests/bank-account.test.ts`](./examples/bank-account/tests/bank-account.test.ts).
Run them from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time, in this environment (Node `v24.15.0`,
npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2`): **25 tests passed,
0 failed**, and `tsc --noEmit` reported no errors. Re-run it yourself — do
not trust this sentence.

---

## 6. Tests

Tests assert observable behavior through the public API, written as plain
behavior sentences with Vitest's `describe`/`it`. Each concept from §2 has
proof:

| Concept | Test(s) |
|---|---|
| Creation / initialization | “sets identity, owner, and opening balance from valid values” |
| Invariants at birth | invalid account numbers, blank owner, negative and `NaN` opening balance → throws |
| Behavior on state | “increases the balance for a valid amount”, “decreases the balance for a valid amount” |
| Failed behavior changes nothing | zero/negative/`NaN`/`Infinity` amounts and over-withdrawal → throws, balance unchanged |
| Per-object state | “keeps instance state independent…” |
| Same-object identity (alias) | “treats two references to the same account as one object…” |
| No outside setter | “has no balance setter…” (assignment throws `TypeError` at run time) |
| Static shared state | “increases the shared count…”, failed creation not counted |

Edge cases deliberately covered: empty/whitespace/short/long/non-digit
account numbers, blank owner, `NaN` and infinite amounts, withdrawing one
unit above the balance. Not tested (honestly out of scope): garbage
collection timing, and duplicate account numbers, which this class does not
prevent (§2.4).

---

## 7. Design decisions and notes

- **Decision made:** one `BankAccount` class; identity members `readonly`;
  balance runtime-private (`#balance`, getter only) and mutable only through
  rule-checking `deposit`/`withdraw`; all validation in the constructor;
  static counter kept only as a teaching demo.
- **Alternatives rejected:** loose variables/functions, public mutable
  balance field, fully immutable account — reasons in §4.
- **Local note:** [001-bank-account-class-design](./design-decisions/001-bank-account-class-design.md)
- **Design review in one breath:** responsibilities are clear (the account
  owns its money rules); coupling is low (callers need only the constructor
  and two methods); encapsulation holds at the smallest level (the next lesson
  deepens it); the one questionable point is the static counter — global
  mutable state that real code should justify or remove.

---

## 8. Common mistakes / code smells

- **“The class *is* the object.”** Writing `BankAccount.balance` (without an
  object) for an instance member. Instance members need an object first.
- **Making everything static** because it avoids passing objects around. You
  trade per-object state for one shared global state — the mixing-up pain
  from §1 returns, now hidden inside the class.
- **Public mutable fields everywhere.** The class becomes a data bag; its
  methods and rules can be bypassed. If a field is public and writable, ask
  what rule it breaks.
- **Trusting types to enforce domain rules.** `balance: number` happily
  accepts `-500` and `NaN`. Types check shape; the class must check meaning.
- **Confusing an alias with a copy.** `const b = a;` names the same object;
  it does not clone it. Expecting `b` to be independent is a classic bug.
- **A constructor that accepts anything.** Invalid objects then exist, and
  every method must defend against them.
- **Reaching for patterns early.** No interface, base class, or factory is
  needed to solve §1. Add abstraction when a real second variant appears.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. Sara and Omar each have a `BankAccount`. Sara deposits. Omar's balance does
   not move. Which idea explains this in one sentence?
   <details><summary>Answer</summary>Instance state belongs to one object; each
   `new BankAccount(...)` creates an object with its own `#balance`. Only a
   static member would be shared.</details>
2. `const alias = saraAccount; alias.deposit(10);` — what is
   `saraAccount.balance` afterwards, and why?
   <details><summary>Answer</summary>It also increased: `alias` is a second
   reference to the same object, not a new object.</details>
3. Why is `BankAccount.createdCount` written without an object, while
   `saraAccount.balance` needs one?
   <details><summary>Answer</summary>`createdCount` is static — one shared
   copy on the class. `balance` is instance state — one copy per account.</details>
4. What invalid state becomes possible if we replace `#balance` + getter with
   a public `balance: number` field?
   <details><summary>Answer</summary>Any outside code can assign a negative
   (or `NaN`) balance directly, bypassing `withdraw`'s rule. The invariant
   “balance is never negative” would no longer be guaranteed.</details>
5. Small modification: explain in words where a rule “a frozen account cannot
   withdraw” would live, and what state you would add.
   <details><summary>Answer</summary>As private state on the account (e.g. a
   `#frozen` flag with freeze/unfreeze methods), checked inside `withdraw` —
   the rule lives with the state it protects, not in callers.</details>

Then do the exercise:
[01-library-book-copy](./exercises/01-library-book-copy.md) — same ideas, new
domain. Its complete reference solution is always in
[`solutions/`](../../../solutions/00-oop-foundations/01-classes-and-objects/01-library-book-copy/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)
  — fields, visibility, `readonly`, `static`, accessors
- [Class diagram notation](../../../reference/uml/class-diagrams.md) — reading
  the diagram in §3
- [Glossary](../../../docs/glossary/glossary.md) — object, class, instance,
  state, identity, invariant
- [Learning method](../../../docs/overview/learning-method.md) — Guided Mode
  and what counts as understanding
- Next lesson: [02-encapsulation-and-abstraction](../02-encapsulation-and-abstraction/README.md)

## Completion check

- [ ] I can explain the motivation (why loose variables hurt).
- [ ] I can implement a small class in TypeScript with constructor validation.
- [ ] I can say when a class is *not* the right tool (script, pure value).
- [ ] I ran the tests and can explain what each group proves.
- [ ] I reviewed the trade-offs, including the static counter.
- [ ] I completed the exercise without copying the bank-account solution.
