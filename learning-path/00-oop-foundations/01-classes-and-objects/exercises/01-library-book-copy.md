# Exercise: Library Book Copy

Apply Lesson 01 in a new domain. A complete reference solution is always
provided under [`solutions/`](../../../../solutions/00-oop-foundations/01-classes-and-objects/01-library-book-copy/README.md)
— compare your design and tests against it.

## Roadmap location

- **Stage / topic:** 0 — OOP Foundations / 01 Classes and Objects
- **Prerequisites:** [Lesson 01 — Classes and Objects](../README.md)
- **Reference pages:**
  [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario

A small library tracks physical book copies. One *title* (e.g. "Clean Code")
can have several *copies* on the shelf, and copies of the same title are
different objects with different barcodes and different loan states. Borrowing
a copy must never change another copy.

## Requirements

Design and implement a `BookCopy` class (plus tests) with:

- a **barcode** that is exactly 5 digits — its identity, fixed at creation;
- a **title** that is not blank — fixed at creation;
- loan state with exactly two behaviors, `checkOut()` and `returnCopy()`:
  checking out an already-checked-out copy is rejected, and returning a copy
  that is not checked out is rejected; in both cases the state is unchanged;
- a way to ask, from outside, whether the copy is currently checked out —
  but no public way to set that state directly;
- constructor validation so a copy with a bad barcode, a blank title, or an
  impossible initial state cannot be created;
- one **static** member of your own choosing that demonstrates "shared by the
  class, not per object" — and a written sentence on why it might be a bad
  idea in real library software.

## Constraints

- TypeScript in strict mode, Vitest tests written as behavior sentences.
- One independent lab: its own `package.json`, `src/` folder, and `tests/`
  folder — no shared workspace, no app framework beyond the test runner,
  no patterns, interfaces, or base classes — this lesson needs none of them.
- A checked-out copy **cannot** be checked out again; do not "fix" repeats by
  silently succeeding.

## Your tasks

1. Write the class shape first: identity, state, behavior. Decide which
   members are `readonly`, which state is a `#` private field with a getter,
   and why.
2. Add the constructor with validation. Predict what happens to your static
   member when validation fails.
3. Implement `checkOut()` and `returnCopy()` with their guards.
4. Write tests proving: creation rules, both happy paths, both rejected
   transitions (state unchanged), two copies are independent, and an alias
   (`const sameCopy = copy;`) observes the same state.
5. Run `npm test` and `npm run typecheck` in your lab and record the real
   results (passed/failed counts, type errors) in your notes — never claim
   a run you did not do.

## Acceptance criteria

- [ ] A copy with a non-5-digit barcode or blank title cannot be created.
- [ ] `checkOut()` on an available copy makes it checked out; a second
      `checkOut()` is rejected and the copy remains checked out.
- [ ] `returnCopy()` on a checked-out copy makes it available; `returnCopy()`
      on an available copy is rejected and it remains available.
- [ ] Outside code cannot set the loan state directly: the compiler rejects
      it, and a cast-then-assign attempt fails at run time as well.
- [ ] Checking out copy A does not change copy B of the same title.
- [ ] An alias reference observes the same loan state as the original.
- [ ] Tests assert behavior through the public API and all pass;
      `tsc --noEmit` reports no errors.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — shape</summary>

Identity and title: `readonly` properties assigned in the constructor. Loan
state: a `#` private field with a getter, changed only inside `checkOut` and
`returnCopy`.
</details>

<details>
<summary>Hint 2 — impossible states</summary>

The constructor should only ever create an *available* copy. There is no
constructor parameter for loan state — that is how "checked out by a person
who does not exist" stays impossible.
</details>

<details>
<summary>Hint 3 — guards</summary>

Mirror the bank account's shape: reject the invalid transition by throwing
(a plain `Error` fits a state-dependent rejection), and throw *before*
changing any state so a failed call changes nothing.
</details>

<details>
<summary>Hint 4 — static</summary>

You already know one honest option from the lesson. If you reuse it, write
the one-sentence critique the requirements ask for — the critique is the
actual learning point, not the counter.
</details>

## Suggested tests

- Behavior to prove: create → check out → return round trip; independence of
  two copies; alias visibility; no outside setter for loan state.
- Edge cases to check: barcode `"1234"`, `"123456"`, `"12A45"`, `""`;
  blank/whitespace title; double check-out; return-before-check-out;
  state unchanged after every rejection.

## Reflection

Answer in your notes or to your mentor, in your own words:

- Which members of your design are identity, which are state, which are
  behavior — and how did you decide?
- Which alternative did you reject (public mutable field? status string?
  static loan flag?) and what did it cost?
- What change would put pressure on this design next — e.g. due dates and
  fines, or "who borrowed it"? Which of those belong on `BookCopy`, and
  which are hints that a *different* object is needed? (Hold that thought;
  later stages answer it.)
- What did your static member teach you, and why might you delete it?

## Reference solution

Always provided: [Library Book Copy reference solution](../../../../solutions/00-oop-foundations/01-classes-and-objects/01-library-book-copy/README.md)
— `solutions/00-oop-foundations/01-classes-and-objects/01-library-book-copy/`
with its own `package.json`, `src/book-copy.ts`, and
`tests/book-copy.test.ts` (16 tests passing, typecheck clean).
