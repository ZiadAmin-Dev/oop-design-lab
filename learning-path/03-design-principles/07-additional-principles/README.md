# Lesson: Additional Principles — Eight Balancing Habits

Eight heuristics that keep designs honest: compose instead of
inheriting, program to interfaces, talk to one hop away, say each
knowledge once, stay simple, build only what is asked, separate
concerns, and never surprise the caller.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 3 — Design Principles (GRASP & SOLID)
- **Topic folder:** `learning-path/03-design-principles/07-additional-principles/`
- **Prerequisites:** [Lesson 06 — DIP](../06-solid-dip/README.md) (contracts
  and inversion — one of today's eight formalizes what you just built) and
  Stage 1 Lesson 06 (Design for Change: evidence before abstraction).
- **Reference pages:**
  [SOLID quick reference](../../../reference/design-principles/solid.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- name the smell each of the eight principles answers, and spot it in §1;
- choose composition over inheritance when a variation is a *policy*,
  not a *kind* — and say when inheritance is still the honest tool;
- program to an interface where a seam earns its keep, and refuse
  interface ceremony where it does not (KISS/YAGNI budget);
- keep callers at one hop (Least Knowledge) and each piece of
  *knowledge* in one home (DRY) without factoring code prematurely;
- separate concerns so each concern has exactly one home;
- keep surprising behavior out of public semantics (Least Surprise);
- explain how the eight balance and sometimes pull against each other —
  they are heuristics weighed by evidence, not laws to maximize.

---

## 1. Problem / motivation

A library loan desk, enthusiastic first version:

```typescript
class ReferenceBook extends Book {           // loan kind as subclass
  loanDays() { return 2; }
  renew() { throw new Error("never renewable"); }   // LSP strain (Lesson 04)
}

class LoanDesk {
  private repo = new InMemoryBookRepository();      // concrete news inside
  private log: string[] = [];

  lend(book: Book, borrower: string, today: number) {
    // trim/blank guard copied here… (also in Book, Loan, Member…)
    if (book.title.trim() === "") throw new Error("blank title");
    const due = today + (book instanceof ReferenceBook ? 2 : 14); // kind-switch
    this.log.push(`Loaned ${book.title} to ${borrower}`);
    return { book, due, policy: book.policy };      // callers chain .book.title
  }

  renew(loan: any, today: number) {
    loan.due = today + 14;   // resets from \"today\": renew early, lose days!
  }
}
// …plus a fine-calculation engine and email-template system nobody asked for.
```

Count the pains — each one gets a principle in §2:

| # | Smell in §1 | Principle that answers it |
|---|---|---|
| 1 | Loan kind modeled as a `Book` subclass pile; renewal that throws instead of answering | Composition over Inheritance |
| 2 | Desk news up concrete storage; tests must use the real thing | Program to an Interface |
| 3 | Callers chain `loan.book.title`, reach into policy internals | Least Knowledge |
| 4 | The same blank-text guard copied into every class | DRY |
| 5 | Fine engine + email templates built speculatively | KISS, YAGNI |
| 6 | One god class storing, lending, charging, formatting | Separation of Concerns |
| 7 | `renew` resets the due date from an ambiguous “today” | Least Surprise |

**Pause and predict:** a second book kind and a real database are both
announced for next month. Which lines of §1 edit — and which pains get
*worse*? Keep that list; §3 answers it line by line.

---

## 2. Concept explanation

| Principle | One-line question it asks | Smell it prevents |
|---|---|---|
| Composition over Inheritance | “Is this variation a policy I can *hold*, or a kind I must *be*?” | Subclass piles; inheritance for reuse alone |
| Program to an Interface | “Do I depend on the promise, or on today’s mechanism?” | Concrete `new`s inside stable code |
| Least Knowledge | “Am I talking to a stranger’s stranger?” | Message chains (`a.b.c.d`) |
| DRY | “Where is this *knowledge* stated — once, or everywhere?” | Duplicated rules that drift apart |
| KISS | “Is this the simplest design that satisfies *today’s* requirement?” | Clever universal machinery |
| YAGNI | “Has anyone actually asked for this yet?” | Speculative features and seams |
| Separation of Concerns | “Does this concern live in exactly one home?” | God classes; shotgun surgery |
| Least Surprise | “Would the caller predict this behavior from the name?” | Silent resets, half-applied effects |

### 2.1 Composition over Inheritance

Inheritance says: *is-a kind of*, and binds the subclass to the parent’s
whole shape and lifecycle. Most day-to-day variation is not kind-ness —
it is **policy**: loan terms, pricing rules, notification channels.
Policies vary independently of the things they serve (a reference book
is still a book; its *terms* differ).

Composition says: *has-a collaborator*. `Loan` holds a `LoanPolicy`;
`Book` stays facts-only. New terms = a new collaborator, wired at
assembly — no hierarchy edits, no inherited methods you must override
or refuse (the `renew()` that throws in §1 is LSP strain announcing
itself). Inheritance remains right for true kind hierarchies with a
shared lifecycle (Stage 0, Lesson 04) — the objection is to reaching
for it as the default variation tool. (GRASP's Composition heritage:
Stage 0 Lesson 06.)

### 2.2 Program to an Interface

Depend on the *promise surface* (`BookRepository`, `LoanNotifier`,
`LoanPolicy`), not on the concrete mechanism (`InMemory…`, a log
array, an SMTP client). Consequences you already proved in Lesson 06:
swaps and test fakes are assembly-only, and stable code stops reading
hardware-shaped APIs.

The budget (with §2.5/§2.6): an interface earns its keep when there is
a second implementation, a test fake, or a genuinely volatile detail.
“Interface per class, forever one implementation, no fake ever” is
ceremony wearing the principle’s name.

### 2.3 Least Knowledge (Law of Demeter)

Talk only to immediate collaborators — one hop:

```typescript
loan.bookTitle();   // ✅ one hop: loan answers
loan.book.title;    // ❌ two hops: caller knows loan's internals
loan.policy.loanDays();
```

Each extra hop is knowledge the caller must not need: if `Loan`
changes *how* it holds its book, chained callers break for a change
that is none of their business. The fix is small delegating questions
on the owner (`bookTitle()`, `isbn()`), which also reads better at the
call site. (Stage 2 Lesson 04 drew these chains as graphs.)

### 2.4 DRY — Don't Repeat Yourself (knowledge, not keystrokes)

DRY's unit is **knowledge**, not text. “Titles must not be blank” is
one rule; stated in five classes it becomes five places to fix when
the rule changes — and five chances to drift. State it once
(`validation.ts`), import it everywhere.

The counter-pressure: two similar code blocks that express *different*
knowledge may look duplicated and be honestly separate. Factoring them
prematurely welds unrelated concepts (the “wrong abstraction” trap,
Stage 8 will revisit). Evidence rule: extract when the *same rule* is
provably repeated, not when lines merely look alike.

### 2.5 KISS — Keep It Simple

Prefer the simplest design that satisfies the current requirement —
straight-line code over a mini-framework, a concrete class over a
factory-of-factories. Simplicity is not the absence of abstractions;
it is abstractions only where a named variation or test seam demands
one (§2.2's budget). KISS is the governor on the other seven
principles: DRY extraction, interfaces, and composition all stop
where they stop paying.

### 2.6 YAGNI — You Aren't Gonna Need It

Do not build for hypothetical requirements. The §1 fine engine exists
because someone *imagined* fines; when fines arrive, the seam
(`Loan.overdueDaysOn`, a notifier contract) absorbs them as a new
concern — designed with real requirements in hand, not guessed ones.
YAGNI ≠ never generalize: it says *evidence first* (Stage 1, Lesson
06), then generalize in the small step the evidence pays for.

### 2.7 Separation of Concerns (SoC)

Each concern — storage, terms, lifecycle, announcing, sequencing —
lives in exactly one home with one reason to change (SRP's view from
Stage 3 Lesson 02, GRASP's Controller/Creator split from Lesson 01).
The §1 god class fails SoC because *every* change (new storage, new
wording, new rule) edits the same file for unrelated reasons. Test
used in §7: name the concern, point at its single home; if a concern
has two homes, or a home has two concerns, redraw.

### 2.8 Least Surprise (Principle of Least Astonishment)

Public behavior should match what the name and context predict:

- `renewOn(day)` **extends the current due day** (`due += period`) —
  it never silently resets from an ambiguous “today”, which would
  punish renewing early (§1). Refusing an overdue renewal is honest;
  quietly shortening the loan is not.
- Refusals happen **before** side effects: a failed lend announces
  nothing (§2.7's sequencing in `LoanService`).
- Terminal transitions refuse loudly: returning twice throws, it does
  not pretend to succeed.

Surprise is measured from the *caller's* chair — a design review
question, not a naming preference.

### 2.9 How the eight balance (read this twice)

These principles pull against each other, and the senior skill is the
weighing, not any single principle:

- **DRY ↔ KISS/YAGNI:** extract the proven-shared rule; leave
  look-alike-but-distinct code alone until evidence says otherwise.
- **Program to an Interface ↔ KISS:** seam where variation/fakes are
  real; concrete where they are not (§2.2's budget).
- **Composition ↔ KISS:** a held collaborator beats a subclass pile —
  but a one-line value needs no policy object at all.
- **Least Knowledge ↔ SoC:** one-hop delegators keep both the chain
  and the concern in their homes.

Stage 1, Lesson 06's rule governs all of it: principles are
*evidence-weighted heuristics*. “I applied all eight maximally” is a
smell report, not an achievement.

### 2.10 What these principles do not solve

- They do not design the contracts themselves (that is ISP/LSP/DIP —
  Lessons 04–06): a simple, composed, single-home *bad* contract is
  still a bad contract.
- DRY does not mean “no duplication anywhere” (§2.4); KISS/YAGNI do
  not license under-design when evidence *has* arrived.
- None of the eight replace requirements thinking: the fine engine's
  real problem was building unasked features — a scope discipline
  (§2.6), not a class-shape one.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/library-loans/`](./examples/library-loans/README.md).

### Step A — Terms compose in; Book stays facts (§2.1, §2.2)

```typescript
export interface LoanPolicy {
  loanDays(): number;
  allowsRenewal(): boolean;
}

export class StandardLoanPolicy implements LoanPolicy {
  constructor(loanDays = 14) { /* positive whole, else RangeError */ }
  loanDays(): number { return this.#loanDays; }
  allowsRenewal(): boolean { return true; }
}

export class ReferenceLoanPolicy implements LoanPolicy {
  static readonly LOAN_DAYS = 2;
  loanDays(): number { return ReferenceLoanPolicy.LOAN_DAYS; }
  allowsRenewal(): boolean { return false; }
}
```

`Book` knows isbn/title only. A “staff loan” tomorrow is a third
policy class, not a third book subclass — and nobody's `renew` throws
because an interface gets an honest `allowsRenewal(): false`.

### Step B — Lifecycle owns its semantics (§2.3, §2.7, §2.8)

```typescript
export class Loan {
  constructor(book: Book, borrowerName: string, startDay: number, policy: LoanPolicy) {
    this.#dueDay = startDay + policy.loanDays();   // terms asked, not computed here
  }

  public bookTitle(): string { return this.#book.title; }  // one hop (§2.3)

  public renewOn(day: number): number {
    if (this.#returned) throw new Error("A returned loan cannot be renewed.");
    if (!this.#policy.allowsRenewal()) throw new Error("…does not allow renewal.");
    if (day > this.#dueDay) throw new Error("An overdue loan cannot be renewed.");
    this.#dueDay += this.#policy.loanDays();       // extends CURRENT due day (§2.8)
    return this.#dueDay;
  }
}
```

### Step C — The coordinator sequences contracts only (§2.2, §2.7)

```typescript
export class LoanService {
  constructor(repository: BookRepository, notifier: LoanNotifier) { /* fail-fast */ }

  lend(isbn: string, borrowerName: string, startDay: number, policy: LoanPolicy): Loan {
    const book = this.#repository.findByIsbn(isbn);
    if (book === undefined) throw new Error(`No catalogued book with ISBN "${isbn.trim()}".`);
    if (alreadyOut) throw new Error(`Book "${book.isbn}" is already out on loan.`);
    const loan = new Loan(book, borrowerName, startDay, policy);
    this.#notifier.notify(`Loaned "${loan.bookTitle()}" to ${loan.borrowerName} until day ${loan.dueDay}`);
    return loan;                                      // announce LAST (§2.8)
  }
}
```

Every refusal is decided before the notifier hears a word — the flow
is drawn in [`diagrams/02-lend-sequence.md`](./diagrams/02-lend-sequence.md);
the smell-to-principle map in
[`diagrams/03-principle-map.md`](./diagrams/03-principle-map.md).

### Step D — One home for shared knowledge (§2.4), and named absences (§2.5/§2.6)

```typescript
// validation.ts — the blank-text and whole-day rules, stated once:
export function requireNonBlankText(value: string, label: string): string { /* … */ }
export function requireWholeNonNegative(value: number, label: string): void { /* … */ }
```

Deliberately **absent** from this lab: fines, email/SMS channels,
multi-copy stock, waitlists. Each is a future concern with a visible
seam (`overdueDaysOn`, the notifier contract) — named absences, not
oversights.

**Read the class diagram as:** "facts hold composed policies; the
coordinator arrows land on contracts; callers stop one hop out. The
missing boxes (fines, email engine) are KISS/YAGNI, drawn by their
absence."

```mermaid
classDiagram
    class Book {
        -isbn
        -title
    }
    class LoanPolicy {
        <<interface>>
        +loanDays() int
        +allowsRenewal() boolean
    }
    class StandardLoanPolicy {
        +loanDays() int
        +allowsRenewal() boolean
    }
    class ReferenceLoanPolicy {
        +loanDays() int
        +allowsRenewal() boolean
    }
    class Loan {
        -book
        -policy
        +bookTitle() String
        +renewOn(day) int
        +returnBook()
    }
    class BookRepository {
        <<interface>>
        +save(book)
        +findByIsbn(isbn) Book
    }
    class LoanNotifier {
        <<interface>>
        +notify(message)
    }
    class LoanService {
        +lend(...) Loan
    }
    Loan --> Book
    Loan --> LoanPolicy : composed-in terms
    StandardLoanPolicy ..|> LoanPolicy
    ReferenceLoanPolicy ..|> LoanPolicy
    LoanService --> BookRepository : contract
    LoanService --> LoanNotifier : contract
    LoanService ..> Loan : creates
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| §1 subclass pile + god desk | Fastest first draft; everything reachable | Kind changes edit hierarchy; storage/wording/rules welded; speculative engine rots untested | Rejected — the smells *are* the cost |
| **Chosen:** composed policies, contract-programmed coordinator, one-hop loan, single guard home, named absences | Each concern one home; swaps/fakes assembly-only; semantics predictable | Up-front seam choices; delegator methods to maintain | Chosen — every seam has a named second use or test |
| Interface on every class, patterns everywhere | Maximum “abstractness” optics | Ceremony without evidence; KISS/YAGNI violated | Rejected: maximal application is a smell (§2.9) |
| Build the fine/notification engine now | Ready if asked next month | Unasked, untested generality; real requirements will differ | Rejected (YAGNI) — seams already admit them later |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `Book` facts-only (trimmed isbn/title).
2. `LoanPolicy` contract + `StandardLoanPolicy` (14d, renewable) +
   `ReferenceLoanPolicy` (2d, never) — composed into `Loan`.
3. `Loan`: due = start + policy days; one-hop `bookTitle()`/`isbn()`;
   `renewOn` extends current due day, refuses overdue/returned/
   non-renewable; terminal `returnBook()`; `overdueDaysOn`.
4. Contracts `BookRepository` / `LoanNotifier` + in-memory/log
   implementations; guards sharing one validation home.
5. `LoanService(repository, notifier)`: catalogue, lend (unknown or
   already-out refuses before notify), return via the loan.

Build it in small steps:

1. **Smell inventory.** List §1's pains against the §2 table before
   writing code. Predict the second-kind + database edit count.
2. **Facts + one guard home.** Book and validation first — DRY where
   the rule is provably one rule.
3. **Policy composition.** Loan over hand fakes first; then both real
   policies. If swapping terms edits `Loan`, composition leaked.
4. **Coordinator over contracts.** Lend path with refusals before
   notify; prove with a literal fake repository/notifier.
5. **Absence audit.** Write down what you refused to build (fines,
   email, multi-copy) and which seam admits each later.

Final design: [`examples/library-loans/src/loan.ts`](./examples/library-loans/src/loan.ts)
(plus `book.ts`, `loan-policy.ts`, `book-repository.ts`,
`loan-notifier.ts`, `loan-service.ts`, `validation.ts`) with tests in
[`examples/library-loans/tests/library-loans.test.ts`](./examples/library-loans/tests/library-loans.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **15 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Principle claim | Test(s) |
|---|---|
| Composition (§2.1) | standard/reference/custom policies drive `Loan` identically-shaped; invalid day counts rejected |
| Program to an Interface (§2.2) | literal fake repository + notifier drive `LoanService` unchanged |
| Least Knowledge (§2.3) | `bookTitle()`/`isbn()` one-hop answers asserted; service itself uses only loan one-hop methods |
| DRY (§2.4) | blank/invalid inputs rejected identically across Book, Loan, policies (one guard, many callers) |
| KISS/YAGNI (§2.5/§2.6) | no fine/email/multi-copy code exists to test — absence verified by the file list in the example README |
| SoC (§2.7) | repository duplicate rule, notifier copy-out, service refusals each proven at their own home |
| Least Surprise (§2.8) | renew extends *current* due (14→28→42, not from “today”); overdue/returned/non-renewable refuse with due day unchanged; failed lends notify nobody |

Edge cases deliberately covered: renewal on the due day itself,
duplicate ISBN, re-lend after return, forged-message copy-out. Not
tested: real dates/money (seams exist; requirements do not).

---

## 7. Design decisions and notes

- **Decision made:** terms composed via `LoanPolicy`; coordinator
  programmed to repository/notifier contracts; one-hop answers on
  `Loan`; guards single-homed in `validation.ts`; renewal extends the
  current due day; fines/email/multi-copy deliberately unbuilt.
- **Alternatives rejected:** subclass kinds, god desk, interface
  ceremony, speculative engines — reasons in §4.
- **Local note:** [001-library-principles-balance](./design-decisions/001-library-principles-balance.md)
- **Design review in one breath:** for each principle, point at its
  home in the code — or at the named absence. A principle you cannot
  point at, you did not apply; a principle applied with no home to
  point at is ceremony.

---

## 8. Common mistakes / code smells

- **Inheritance for policy variation.** Subclass per loan/pricing/
  channel kind; overridden methods that throw (§1) — compose a policy
  collaborator instead (§2.1).
- **Concrete `new` in stable code.** The coordinator constructing its
  repository (§2.2) — inject the contract; assembly chooses.
- **Message chains.** `loan.book.policy.loanDays()` callers (§2.3) —
  one-hop questions on the owner.
- **DRY by grep.** Factoring look-alike code that states different
  rules; or the same rule stated in five files (§2.4) — extract
  *knowledge*, on evidence.
- **Speculative generality.** Engines for unasked features (§2.6);
  interface-per-class forever (§2.2) — KISS/YAGNI budget both.
- **God class / concern drift.** Storage + rules + wording in one
  file (§2.7) — name each concern, give it one home.
- **Surprising semantics.** Renewal that resets, double-return that
  silently succeeds, notifications before refusals (§2.8) — predict
  behavior from the caller's chair.
- **Maximalism.** “All eight, everywhere, always” (§2.9) — heuristics
  weighed by evidence, never maximized.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. A “staff loan” (30 days, one renewal) is requested. §1 design vs.
   lab design: what changes?
   <details><summary>Answer</summary>§1: new subclass + kind-switch edits
   (+ its throwing-renewal problem). Lab: one new `LoanPolicy`
   implementation wired at assembly; Book/Loan/Service untouched.</details>
2. A caller writes `loan.book.title` and `loan.policy.loanDays()`.
   Which principle object, and what is the one-hop rewrite?
   <details><summary>Answer</summary>Least Knowledge (§2.3): `loan.bookTitle()`
   exists; loan-days should be asked via a loan question (or the due
   day), never by reaching into the composed policy.</details>
3. Two payment-formatting blocks look identical but will evolve
   differently. DRY ruling?
   <details><summary>Answer</summary>Leave them (§2.4): duplicated *code*
   stating different *knowledge* is not DRY duplication. Extract when
   the same rule repeats, on evidence.</details>
4. Management asks for the fine engine “just in case” next quarter.
   Answer with §2.5/§2.6 — and name what already exists for later.
   <details><summary>Answer</summary>YAGNI: build when requirements
   arrive. The seams (`overdueDaysOn`, notifier contract) admit it as
   a new concern without reopening Loan/Service wiring.</details>
5. Small modification: renewals must also be *announced*. Which
   principles shape the change?
   <details><summary>Answer</summary>SoC (§2.7): telling stays in the
   notifier concern — the service sequences one `notify` after a
   successful renewal; Loan's semantics and the repository stay
   untouched. Refusals still announce nothing (Least Surprise).</details>

Then do the exercise:
[01-workshop-booking](./exercises/01-workshop-booking.md) — rebuild a
booking desk applying all eight, including what you refuse to build.
Its complete reference solution is always in
[`solutions/`](../../../solutions/03-design-principles/07-additional-principles/01-workshop-booking/README.md).

---

## 10. Further reading and references

- [SOLID quick reference](../../../reference/design-principles/solid.md)
  — where these eight sit beside SRP…DIP (each now its own lesson)
- [Glossary](../../../docs/glossary/glossary.md) — principle rows
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [06-solid-dip](../06-solid-dip/README.md)
- Next stage: [Stage 4 — Dependency Management & DI](../../../learning-path/04-dependency-management-and-di/README.md)

## Completion check

- [ ] I can name the smell each of the eight principles answers.
- [ ] I can turn a kind-subclass into a composed policy collaborator.
- [ ] I can program to an interface where a seam pays — and refuse
      ceremony where it does not.
- [ ] I can spot message chains and duplicated knowledge on sight.
- [ ] I ran the tests and can explain the renew-extends-current-due
      and refuse-before-notify proofs.
- [ ] I completed the exercise, including its named absences.
