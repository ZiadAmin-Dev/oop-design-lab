# Lesson: Abstraction

Abstraction: public interface vs. implementation, hiding complexity
behind a simple contract, swappable implementations, and what
abstraction is not.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/03-abstraction/`
- **Prerequisites:** [Lesson 02 — Encapsulation](../02-encapsulation/README.md)
  (hiding *state*); this lesson hides *mechanism* behind a contract.
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- separate a component's public interface (the contract) from its
  implementation (the mechanism);
- explain abstraction as *hiding complexity behind a simple promise*;
- swap implementations behind one contract without touching callers;
- distinguish abstraction (design) from the `interface`/`abstract`
  keywords (one way to express it);
- recognize leaky abstractions that expose mechanism and break.

---

## 1. Problem / motivation

An app stores small pieces of named data — a user's theme, their
preferred language, a draft note. Callers need one simple service:
**remember this string under this name; give it back when asked.**

Behind that service, storage can be very different beasts:

- entries kept in a fast **hash map**;
- entries kept in a plain **array**, searched from the first item;
- tomorrow, perhaps, entries in a **file** or a **database**.

First version, no abstraction — every caller learns the storage:

```typescript
// Caller A works with the Map directly:
const entries = new Map<string, string>();
entries.set("theme", "ocean");

// Caller B works with the array directly:
const list: { key: string; value: string }[] = [];
list.push({ key: "theme", value: "ocean" });

// Every caller must now know: which shape? overwrite or push?
// duplicate keys allowed? blank keys? searching how?
```

Feel the pain:

1. **Mechanism leaks into every caller.** Each consumer must know the
   storage shape and re-implement overwrite/lookup rules.
2. **Swapping storage edits the app.** Map → file storage means
   hunting down every place that touched the map or array.
3. **Rules scatter.** “Blank keys are invalid” exists only if every
   caller remembers to check.

The abstraction answer: **publish one simple contract — remember a
string by name, return it on request — and hide each storage mechanism
behind it.** Callers ask by name; stores decide how remembering works.

**Pause and predict:** if tomorrow storage moves from a map to a file,
how many caller files should need edits in each design?

---

## 2. Concept explanation

### 2.1 Public interface vs. implementation

Every well-abstracted component presents two faces:

- **Public interface (the contract):** names, signatures, units, and
  promises callers may rely on — here four methods:
  `set(key, value)`, `get(key)`, `delete(key)`, `has(key)`, with
  defined behavior for missing keys and blank keys.
- **Implementation (the mechanism):** everything else — hash buckets
  or array scans, entry objects, internal ordering. Callers must not
  depend on any of it.

The test of a clean split: *can the implementation be replaced without
a single caller changing?* If yes, you have an abstraction. If callers
break, mechanism leaked.

### 2.2 Abstraction is hiding complexity, not adding types

Abstraction means **presenting the essential service while hiding the
messy how**. “Remember this by name” is the essential idea; hash
functions and linear scans are the mess. Good abstractions share
observable traits across good designs (from this curriculum's teaching
rules):

- the contract is smaller and simpler than any implementation;
- implementations can vary independently behind it;
- callers get *more* leverage (swap, fake, substitute) with *less*
  knowledge.

An `interface` keyword is one way to *state* a contract in TypeScript —
it is not abstraction itself. A class can offer a clean abstraction
with no interface at all (Lesson 02's cart does), and an interface can
leak mechanism badly (a contract exposing `entriesArray(): {key,value}[]`
abstracts nothing).

### 2.3 Swappable implementations: the payoff proof

When implementations hide behind one contract, three things become cheap:

1. **Storage swaps** — map today, array in the exercise's tests, file
   or database tomorrow; callers untouched.
2. **Test doubles** — a fake store (`{ get: () => "ocean", ... }`)
   substitutes in tests with no storage ceremony.
3. **Upgrades in place** — the array store can become a map internally
   when scale demands it; every caller benefits without edits.

This is polymorphism's quieter sibling: Lesson 05 studies dispatch
itself; here the star is the *stability of the contract* while
implementations churn behind it.

### 2.4 Abstraction vs. encapsulation (two halves of hiding)

Students merge these constantly; keep them apart:

| | Encapsulation (Lesson 02) | Abstraction (this lesson) |
|---|---|---|
| Hides | **State** — what the object holds | **Mechanism** — how the service is produced |
| Guards | Invariants (valid states only) | Simplicity (callers need less knowledge) |
| Example | `#lines` unreachable; copies out | `get(key)` promise; Map/array hidden |
| Broken when | Leaky getter exposes the list | Contract exposes raw storage shapes |

A component usually needs both: hidden state *and* a simple contract.
Lesson 02 built the first; this lesson builds the second on top.

### 2.5 Leaky abstractions: when the mechanism shows through

An abstraction **leaks** when callers must know implementation detail
to use it correctly. Symptoms:

- callers must pass storage-shaped arguments (entry objects, raw
  arrays) or call setup steps in a magic order the contract never promised;
- error types/messages expose internals callers must parse;
- performance characteristics (linear scan vs. hash lookup) become
  correctness requirements because callers depend on result *order*
  the contract never promised.

Leaks are not caused by bad keywords; they are caused by designing the
contract around the mechanism instead of around the caller's need.
Design contracts caller-first: *what question are callers asking?*

### 2.6 What abstraction does not solve

- It does not choose the right contract — that is still design work
  (Stage 1 develops it into responsibility assignment).
- It does not make implementations equal: equal *promises*, different
  costs — choosing remains a real decision (§4).
- Adding an interface everywhere “for abstraction” is ceremony without
  payoff when there is one implementation and no variation coming
  (YAGNI — Stage 1, Lesson 06).

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/key-value-store/`](./examples/key-value-store/README.md).

### Step A — The contract: four promises, no mechanism

```typescript
export interface KeyValueStore {
  set(key: string, value: string): void;
  get(key: string): string | undefined;
  delete(key: string): boolean;
  has(key: string): boolean;
}
```

Everything a caller may know fits in that signature — plus the rules
this lesson tests everywhere: keys are trimmed and non-blank, setting
an existing key overwrites it, missing keys read as `undefined`/`false`,
values are strings. Storage shapes exist nowhere at this layer.

### Step B — Two implementations, same promise

```typescript
export class MapKeyValueStore implements KeyValueStore {
  #entries = new Map<string, string>();

  public set(key: string, value: string): void {
    requireValue(value);
    this.#entries.set(requireKey(key), value);
  }
  // get / delete / has: one-line delegations to the Map
}

export class ArrayKeyValueStore implements KeyValueStore {
  #entries: { key: string; value: string }[] = [];

  public set(key: string, value: string): void {
    requireValue(value);
    const cleanKey = requireKey(key);
    const existing = this.#entries.find((entry) => entry.key === cleanKey);
    if (existing !== undefined) {
      existing.value = value;
      return;
    }
    this.#entries.push({ key: cleanKey, value });
  }
  // get / delete / has: linear scans over the same entries
}
```

The implementations differ in *everything internal* — data structure,
lookup cost, overwrite mechanics — and in nothing observable. That
sentence is the definition of successful abstraction.

### Step C — The caller programs to the contract only

```typescript
export class Settings {
  #store: KeyValueStore;

  constructor(store: KeyValueStore) {
    if (store == null) {
      throw new Error("A key-value store is required.");
    }
    this.#store = store;
  }

  public saveTheme(theme: string): void {
    const cleanTheme = theme.trim();
    if (cleanTheme.length === 0) {
      throw new Error("Theme must not be blank.");
    }
    this.#store.set("theme", cleanTheme);
  }

  public theme(): string | undefined {
    return this.#store.get("theme");
  }

  public clearTheme(): boolean {
    return this.#store.delete("theme");
  }
}
```

Swap `new MapKeyValueStore()` for `new ArrayKeyValueStore()` — or a
fake whose `get` always answers `"ocean"` (the tests do exactly this)
— and `Settings` cannot tell. The flow is drawn in
[`diagrams/02-settings-sequence.md`](./diagrams/02-settings-sequence.md);
the swap shape in
[`diagrams/03-implementation-swap.md`](./diagrams/03-implementation-swap.md).

**Read the class diagram as:** "one contract (`KeyValueStore`), three
implementations pointing into it, one caller depending only on the
contract. Arrows into the interface are implementations; the arrow out
is the promise callers consume."

```mermaid
classDiagram
    class KeyValueStore {
        <<interface>>
        +set(key, value) void
        +get(key) String
        +delete(key) boolean
        +has(key) boolean
    }
    class MapKeyValueStore {
        +set(key, value) void
        +get(key) String
    }
    class ArrayKeyValueStore {
        +set(key, value) void
        +get(key) String
    }
    class Settings {
        -store
        +saveTheme(theme) void
        +theme() String
        +clearTheme() boolean
    }
    KeyValueStore <|.. MapKeyValueStore
    KeyValueStore <|.. ArrayKeyValueStore
    Settings --> KeyValueStore : depends on contract only
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Callers use a concrete `Map`/array directly (§1) | No contract design up front | Storage shape duplicated in every caller; swaps rewrite the app | Rejected: leaks by construction |
| **Chosen:** contract + hidden implementations | Callers stable across storage swaps; fakes free; rules localized per implementation | One more design step (the contract); implementations must all honor it faithfully | Chosen for this lesson |
| One store class with a mode flag | One class to read | Flag branches inside every method; callers still meet shapes at edges | Rejected: internal switch instead of abstraction |
| Abstract base class instead of interface | Shared key/value validation could live in base | Forces a hierarchy for a capability-only contract; fakes must extend | Equivalent dispatch — interface chosen because nothing is shared but the promise |

Decision rule to carry forward: **design the contract from the
caller's question, hide everything the caller should never need, and
let implementations multiply behind it.**

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `KeyValueStore` contract: `set/get/delete/has` with defined
   missing-key and blank-key behavior.
2. `MapKeyValueStore` and `ArrayKeyValueStore`, each `#private` storage,
   identical observable behavior, own guards (blank keys, non-string values).
3. `Settings(store)`: null-guarded injection; theme save/load/clear
   delegated to the contract.

Build it in small steps:

1. **Contract first.** Write the interface alone. *Pause:* what may a
   caller legitimately know after reading only this page?
2. **One implementation.** Map store + Settings. Predict `theme()`
   before/after save and clear.
3. **Second implementation.** Array store with the *same* tests.
   Predict every result before running — any divergence is a broken promise.
4. **Fake proof.** Hand Settings a literal fake store. If Settings
   needed edits, the abstraction leaked — find where.
5. **Edge discipline.** Blank keys in all four operations, non-string
   values, overwrites, missing-key reads — refused or answered
   identically by both stores.

Final design: [`examples/key-value-store/src/key-value-store.ts`](./examples/key-value-store/src/key-value-store.ts)
plus `settings.ts`, tests in
[`examples/key-value-store/tests/key-value-store.test.ts`](./examples/key-value-store/tests/key-value-store.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **20 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Abstraction idea | Test(s) |
|---|---|
| One contract, both mechanisms | the same eight contract tests pass against Map *and* Array stores (set/get, overwrite, missing, delete, blank keys, non-string values, empty values, trimmed keys) |
| Caller independence | identical `Settings` behavior on Map store, Array store, and a literal fake |
| Encapsulation inside implementations | blank keys/non-string values rejected; storage never exposed |
| Construction guard | null store rejected by `Settings` |

Edge cases deliberately covered: empty-string *values* allowed
(only blank *keys* are rejected), overwriting never duplicates,
delete reports presence truthfully. Not tested: persistence across
processes (a future implementation behind the same contract), typed
non-string values (a caller-side encoding decision).

---

## 7. Design decisions and notes

- **Decision made:** one four-method `KeyValueStore` interface as the
  public contract; Map and Array implementations hide their storage
  behind it with identical observable rules; `Settings` depends only
  on the contract.
- **Alternatives rejected:** caller-side concrete storage, mode-flag
  store class, abstract-class stores — reasons in §4.
- **Local note:** [001-key-value-store-abstraction](./design-decisions/001-key-value-store-abstraction.md)
- **Design review in one breath:** callers ask a domain question
  ("remember this by name") and receive a domain answer; every
  mechanism fact lives behind exactly one implementation — that is
  abstraction doing its job.

---

## 8. Common mistakes / code smells

- **Leaky contract.** Exposing entry arrays, iteration order, or
  storage internals in the interface — callers now depend on
  mechanism; swaps break.
- **Interface = abstraction fallacy.** Adding `interface` keywords
  everywhere while contracts mirror internal fields one-to-one.
  Abstraction is caller-first simplicity, not keyword count.
- **God interface.** One fat contract forcing every implementation to
  stub methods it cannot honor — split by capability.
- **Caller-side storage logic.** Re-implementing overwrite/search
  rules in consumers means the contract promised the wrong thing;
  move the rule behind an implementation edge.
- **Premature abstraction.** A contract with exactly one possible
  implementation and no variation in sight is ceremony — YAGNI until
  a second implementation (or a test fake) earns it.
- **Implementation-shaped errors.** Exceptions whose messages require
  knowing the mechanism force callers to parse internals; contracts
  should promise failure behavior too.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. What may a caller legitimately know from `KeyValueStore` alone?
   <details><summary>Answer</summary>Four promises — set/get/delete/has
   by trimmed non-blank key — with defined missing-key behavior. No
   maps, arrays, or ordering guarantees exist at this layer.</details>
2. Storage moves from Map to a file tomorrow. How many caller files
   change in our design — and in the §1 direct-Map design?
   <details><summary>Answer</summary>Ours: zero (one new implementation
   class). Direct design: every caller that touched the map.</details>
3. Encapsulation hid the cart's `#lines`; abstraction hides Map vs.
   array. What is the one-line difference?
   <details><summary>Answer</summary>Encapsulation hides *state* to
   protect invariants; abstraction hides *mechanism* behind a simple
   contract so callers need less knowledge.</details>
4. A contract adds `entriesArray(): {key,value}[]` "for flexibility."
   What broke?
   <details><summary>Answer</summary>The abstraction leaks: callers can
   now depend on the array shape, and a map/file implementation cannot
   honestly promise it without materializing fake arrays.</details>
5. Small modification: a third store keeps values in a JSON file.
   What changes — contract, `Settings`, or neither?
   <details><summary>Answer</summary>Neither caller-facing piece: add a
   third implementation converting internally to the contract.
   Contract and `Settings` stay untouched — the swap payoff.</details>

Then do the exercise:
[01-book-index](./exercises/01-book-index.md) — hide search mechanism
behind a catalog contract. Its complete reference solution is always
in [`solutions/`](../../../solutions/00-oop-foundations/03-abstraction/01-book-index/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
  — stating contracts without implementations
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  realization arrows in §3
- [Glossary](../../../docs/glossary/glossary.md) — abstraction,
  encapsulation, interface
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [02-encapsulation](../02-encapsulation/README.md)
- Next lesson: [04-inheritance](../04-inheritance/README.md) — subtype
  relationships built on these contracts

## Completion check

- [ ] I can separate contract from mechanism in one sentence each.
- [ ] I can swap implementations behind an interface without caller edits.
- [ ] I can distinguish abstraction from encapsulation and from keywords.
- [ ] I ran the tests and can explain the fake-store proof.
- [ ] I reviewed leaky-abstraction symptoms in the lab code.
- [ ] I completed the exercise without copying the store solution.
