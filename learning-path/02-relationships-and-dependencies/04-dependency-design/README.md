# Lesson: Dependency Design

Dependency design: direct and transitive dependencies, dependency
direction and graphs, stable dependencies, and dependency surface.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 2 — Relationships & Dependencies
- **Topic folder:** `learning-path/02-relationships-and-dependencies/04-dependency-design/`
- **Prerequisites:** [Lesson 03 — Inheritance Design](../03-inheritance-design/README.md)
  (dependency direction previewed there), Stage 0 Lesson 05
  (composition injection) and Lesson 03 (Abstraction contracts).
- **Reference pages:**
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- trace direct *and* transitive dependencies and compute a change radius;
- draw a dependency graph and spot cycles before they harden;
- aim dependencies at stable contracts, not volatile concretes;
- shrink dependency surface to the methods/types actually used;
- explain why demo code couples directly while designed code inverts.

---

## 1. Problem / motivation

Report generation, first version — service wired straight to mechanisms:

```typescript
import { CsvFileReader } from "./csv-file-reader";     // parses files
import { SmtpEmailSender } from "./smtp-email-sender"; // sends email

export class ReportService {
  private reader = new CsvFileReader("/data/scores.csv");
  private sender = new SmtpEmailSender("smtp.example.com");

  generateAndSend(title: string): string {
    const rows = this.reader.readRows();       // CSV details leak in
    const report = rows.map((r) => r.join(",")).join("\n");
    this.sender.send(report);                  // email details leak in
    return report;
  }
}
```

Today: works. Next month: rows come from a database, delivery moves to
Slack, report layout becomes HTML. Each change edits `ReportService` —
the class you most wanted stable — and its tests now need a real CSV
file and a fake SMTP world to verify a title-format rule.

**Pause and predict:** list everything `ReportService` now dependes on,
directly *and* transitively (reader → CSV parser → filesystem;
sender → SMTP client → network config). Which of those did the
*design* intend?

---

## 2. Concept explanation

### 2.1 Dependency basics: arrows point dependent → dependee

A depends on B when B *must exist and behave* for A to work — A imports
it, constructs it, calls it, or is shaped by its types. Draw the arrow
**A ──▶ B** (dependent → dependee). Everything in this lesson is
graph reasoning over those arrows:

- **Direct dependency:** A ──▶ B (one hop).
- **Transitive dependency:** A ──▶ B ──▶ C. A never imports C, yet C's
  change can still break A — transitivity is why “I only touch B” is
  never the whole story.
- **Change radius:** everyone reachable by *reverse* arrows from a
  changed node must be re-checked. Design shrinks radii (§2.3).

### 2.2 Direction and cycles

Direction is a design choice with teeth:

- **Acyclic graphs** compose: leaf contracts first, consumers after;
  initialization and testing have a safe order.
- **Cycles** (A → B → A) couple initialization, mocking, and reasoning:
  neither side can be built, swapped, or tested without the other.
  Break cycles with a contract one side owns, or by moving shared
  concepts to a third, lower box — never by ignoring the loop.

### 2.3 Depend toward stability

Not all dependencies cost equally. **Stable** = rarely changes
(small contracts, domain rules). **Volatile** = changes often
(files, networks, providers, formats).

> **Stable Dependencies Principle (preview — formalized Stage 3):**
> depend in the direction of stability. Volatile things depend on
> stable contracts; stable cores never depend on volatile concretes.

That single inversion is the lab's whole graph:

```text
ReportService ──▶ DataSource ◀── StaticRowsDataSource
              ──▶ ReportFormatter ◀── PlainTextReportFormatter
              ──▶ ReportSender ◀── LogReportSender
```

Arrows from implementations point *inward* to promises; the core's
outgoing arrows land on contracts that change slower than any
implementation behind them. (Full treatment: Stage 3, DIP.)

### 2.4 Dependency surface: depend on little

Your **dependency surface** is everything of B you actually touch:
methods called, types named, exceptions caught, formats assumed.
Two classes can be “one dependency” with wildly different surfaces:

- `DataSource.fetchRows()` — surface: 1 method, rows in/out.
- `CsvFileReader` whole class — surface: path handling, parser
  errors, encoding, delimiters, *and* its transitive parser library.

Smaller surface ⇒ smaller radius when B changes, easier fakes (one
method to fake), and contracts that stay stable (§2.3). This is the
Interface Segregation instinct at graph level: **depend on the
narrowest promise that serves the job.**

### 2.5 Concrete vs. contract dependencies

- **Concrete dependency:** `new SmtpEmailSender(...)` inside the
  consumer. Maximum surface, zero substitutability, tests drag the
  world along.
- **Contract dependency:** a constructor parameter typed by an
  interface (Stage 0, Lessons 05–07 mechanics). Surface = the
  interface; implementations swap behind it.

Demo code and scripts legitimately use concretes. Designed code that
must *change* — rates, carriers, channels, formats — earns contracts
at exactly those seams (Stage 1, Lesson 06's evidence rule).

### 2.6 What dependency design does not solve

- It does not remove dependencies — every useful system has them; it
  aims and shrinks them.
- Inverted graphs can over-abstract: a contract per class with one
  implementation forever is ceremony (Stage 1, Lesson 06).
- Graphs do not enforce themselves: imports in code must match the
  intended arrows, or the diagram becomes fiction (reviews + tests
  with fakes keep it honest).

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/report-service/`](./examples/report-service/README.md).

### Step A — Stable contracts, one method each

```typescript
export interface DataSource {
  fetchRows(): readonly (readonly string[])[];
}

export interface ReportFormatter {
  format(title: string, rows: readonly (readonly string[])[]): string;
}

export interface ReportSender {
  send(report: string): void;
}
```

### Step B — Volatile implementations behind the contracts

```typescript
export class StaticRowsDataSource implements DataSource {
  #rows: readonly (readonly string[])[];

  constructor(rows: readonly (readonly string[])[]) {
    if (rows == null) throw new Error("Rows are required.");
    this.#rows = rows.map((row) => [...row]); // copied in…
  }

  public fetchRows(): readonly (readonly string[])[] {
    return this.#rows.map((row) => [...row]); // …and out
  }
}
// PlainTextReportFormatter, LogReportSender: same one-job shape
```

### Step C — The core depends inward only

```typescript
export class ReportService {
  #dataSource: DataSource;
  #formatter: ReportFormatter;
  #sender: ReportSender;

  constructor(dataSource: DataSource, formatter: ReportFormatter, sender: ReportSender) {
    if (dataSource == null) throw new Error("A data source is required.");
    if (formatter == null) throw new Error("A report formatter is required.");
    if (sender == null) throw new Error("A report sender is required.");
    this.#dataSource = dataSource;
    this.#formatter = formatter;
    this.#sender = sender;
  }

  public generateAndSend(title: string): string {
    const cleanTitle = title.trim();
    if (cleanTitle.length === 0) {
      throw new Error("Report title must not be blank.");
    }

    const rows = this.#dataSource.fetchRows();
    const report = this.#formatter.format(cleanTitle, rows);
    this.#sender.send(report);
    return report;
  }
}
```

**Read the class diagram as:** "arrows from the service land on
*contracts*; arrows from implementations point inward to the same
contracts. No arrow connects the service to a file, a network, or a
format — volatility is walled off behind three one-method promises."
The run is drawn in
[`diagrams/02-generate-sequence.md`](./diagrams/02-generate-sequence.md);
direction rationale in
[`diagrams/03-dependency-direction.md`](./diagrams/03-dependency-direction.md).

```mermaid
classDiagram
    class ReportService {
        -dataSource
        -formatter
        -sender
        +generateAndSend(title) String
    }
    class DataSource {
        <<interface>>
        +fetchRows() String[][]
    }
    class ReportFormatter {
        <<interface>>
        +format(title, rows) String
    }
    class ReportSender {
        <<interface>>
        +send(report) void
    }
    class StaticRowsDataSource {
        +fetchRows() String[][]
    }
    class PlainTextReportFormatter {
        +format(title, rows) String
    }
    class LogReportSender {
        +send(report) void
    }
    ReportService --> DataSource : depends on contract
    ReportService --> ReportFormatter : depends on contract
    ReportService --> ReportSender : depends on contract
    DataSource <|.. StaticRowsDataSource
    ReportFormatter <|.. PlainTextReportFormatter
    ReportSender <|.. LogReportSender
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Direct concrete wiring (§1) | Fastest first version; no contracts to design | Service breaks per mechanism change; tests drag files/networks; transitive surface hidden | Right for throwaway scripts; rejected for changing systems |
| **Chosen:** contracts inward, implementations injected | Swaps/fakes free; radius stops at contracts; core tests stay pure | Wiring + contract design up front | Chosen — volatility here is evidenced |
| Hide concretes behind globals/singletons | Consumer code looks clean | Dependencies become invisible, not loose (§2.6 graph lies); swap still edits the registry | Rejected: worst of both |
| Contract per class, everywhere | Maximal decoupling on paper | Ceremony tax × N; graphs obscure instead of clarify | Rejected: earn each seam (Lesson 06 evidence rule) |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. Three one-method contracts: `DataSource`, `ReportFormatter`, `ReportSender`.
2. Defaults: `StaticRowsDataSource` (defensive copies in/out),
   `PlainTextReportFormatter`, `LogReportSender` (copy-out log).
3. `ReportService(dataSource, formatter, sender)`: null-guarded
   injection; `generateAndSend(title)` validates title *before*
   delegating, then fetch → format → send, returning the report.

Build it in small steps:

1. **Graph first.** Draw §1's arrows including transitive ones
   (parser, filesystem, SMTP, network). Circle the volatile boxes.
2. **Contracts at the circles.** One method each, caller-first (§2.4).
3. **Core.** Service over contracts only; predict the delegation
   order, then prove it with recording fakes.
4. **Swap test.** A fake file-like source + shouting formatter:
   predict output with zero service edits.
5. **Surface audit.** List every member of each concrete class your
   service *could* touch vs. the one method it does. Shrink until
   they match.

Final design: [`examples/report-service/src/report-service.ts`](./examples/report-service/src/report-service.ts)
(plus `data-source.ts`, `report-formatter.ts`, `report-sender.ts`)
with tests in
[`examples/report-service/tests/report-service.test.ts`](./examples/report-service/tests/report-service.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **9 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Dependency idea | Test(s) |
|---|---|
| Stable core, volatile edges | end-to-end report through default implementations, sent exactly once |
| Delegation order/surface | recording fakes prove fetch → format → send with exact arguments |
| Fail-fast direction | blank title asks nobody; throwing formatter ⇒ sender never called |
| Substitutability | wholly unrelated fake implementations drive the service unchanged |
| Construction guards | null source/formatter/sender rejected |
| Defensive boundaries | source copies rows in and out; sender log hands out copies |

Edge cases deliberately covered: three-row fixtures with exact string
equality (no fuzzy formatting), identity of returned report vs. sent
report. Not tested: real files/networks (the point — they live behind
contracts), async sources (Stage 10).

---

## 7. Design decisions and notes

- **Decision made:** service depends only on three one-method
  contracts injected at construction; implementations (memory rows,
  plain text, log) are the volatile edges; fail-fast sequencing with
  title validation in the core before any delegation.
- **Alternatives rejected:** concrete wiring (§1), global hiding,
  contract-per-class ceremony — reasons in §4.
- **Local note:** [001-report-dependency-graph](./design-decisions/001-report-dependency-graph.md)
- **Design review in one breath:** draw the arrows from code imports,
  not intentions. Where an arrow lands on a volatile concrete, either
  invert it through a contract or write down why this demo may pay it.

---

## 8. Common mistakes / code smells

- **Hidden transitive surface.** “I only import the reader” — while the
  reader drags a parser, filesystem, and config into your radius.
  Draw transitivity; shrink it at the contract.
- **Cycles by accretion.** A↔B mutual imports grown one convenience at
  a time until neither builds or tests alone. Break with a contract
  owned by the lower side.
- **Concrete `new` in consumers.** Hard-wired mechanisms (§1) — the
  service edits itself whenever the edge world moves.
- **Fat surfaces.** Depending on a whole class (30 public methods) to
  call one: every extra member is a future breakage you volunteered for.
- **Stable-on-volatile arrows.** Domain cores importing file/network/
  framework concretes directly — direction inverted (§2.3 diagram 03).
- **Globals as “decoupling”.** Static locators hide arrows; the graph
  lies and change radii are discovered in production.
- **Contract mirroring mechanism.** Interfaces shaped like the
  implementation's fields (`getCsvParser()`) — leaks with type safety.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. `ReportService` imports only the contract file. Name one transitive
   dependency it *still* has in the §1 design, and why the lab avoids it.
   <details><summary>Answer</summary>Transitively: CSV parser and SMTP
   client (via the concretes). The lab's service depends on one-method
   contracts, so neither parser nor network is in its radius.</details>
2. In the lab graph, which way do arrows run between service and
   implementations — and why that way?
   <details><summary>Answer</summary>Implementations depend inward on
   stable contracts; the service depends on the same contracts.
   Volatile boxes point at stable promises, so their changes stop there.</details>
3. Why is a one-method `DataSource` better than depending on the whole
   `StaticRowsDataSource` class?
   <details><summary>Answer</summary>Surface: one method vs. every
   public member and future addition. Smaller surface = smaller
   change radius and trivial fakes.</details>
4. A cycle appears: `ReportService` needs data from `sender`'s logs.
   Name two honest fixes (not “just import each other”).
   <details><summary>Answer</summary>Extract a shared lower contract/
   type both depend on, or invert: sender exposes a read contract the
   service depends on — arrows one way, no mutual reach.</details>
5. Small modification: rows must now stream from a remote API.
   What changes in the lab design — count the files.
   <details><summary>Answer</summary>One new `DataSource` implementation
   (remote-wired) + assembly wiring. Service, formatter, sender, and
   their tests (fakes included) stay untouched.</details>

Then do the exercise:
[01-weather-alerts](./exercises/01-weather-alerts.md) — aim three
dependencies at stability. Its complete reference solution is always
in [`solutions/`](../../../solutions/02-relationships-and-dependencies/04-dependency-design/01-weather-alerts/README.md).

---

## 10. Further reading and references

- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  dependency (`..>`) vs. association arrows
- [Glossary](../../../docs/glossary/glossary.md) — dependency, coupling,
  cohesion rows
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [03-inheritance-design](../03-inheritance-design/README.md)
- Next stage: [Stage 3 — Design Principles (GRASP & SOLID)](../../03-design-principles/README.md)

## Completion check

- [ ] I can trace direct and transitive dependencies on a diagram.
- [ ] I can aim arrows from volatile implementations toward stable contracts.
- [ ] I can shrink a dependency surface to the methods actually used.
- [ ] I ran the tests and can explain the recording-fake sequence proof.
- [ ] I reviewed cycle/global-hiding smells in the lab code.
- [ ] I completed the exercise without copying the report solution.
