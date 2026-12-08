# Lesson: ISP — Interface Segregation Principle

ISP: focused, role-based interfaces — clients should not depend on
methods they do not use, and implementers should not sign contracts
they cannot honor.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 3 — Design Principles (GRASP & SOLID)
- **Topic folder:** `learning-path/03-design-principles/05-solid-isp/`
- **Prerequisites:** [Lesson 04 — LSP](../04-solid-lsp/README.md) (forced
  stubs are weakened postconditions — ISP prevents them by contract design)
  and Stage 0 Lesson 03 (Abstraction: contract-first thinking).
- **Reference pages:**
  [SOLID quick reference](../../../reference/design-principles/solid.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- recognize a fat interface by its forced stubs, throws, and unused methods;
- split contracts by *client role*, not by implementing class;
- let small devices implement one role honestly and big devices many;
- keep a contract together when segregation would only add ceremony;
- state when *not* to segregate (one client, one implementer, stable shape).

---

## 1. Problem / motivation

Office devices, first version — one interface to rule them all:

```typescript
interface OfficeDevice {
  print(document: string): string;
  scan(document: string): string;
  sendFax(number: string, document: string): string;
  copy(document: string): string;
}

class BasicPrinter implements OfficeDevice {
  print(document: string) { return `PRINTED: ${document}`; }
  scan() { throw new Error("not supported"); }        // forced lie
  sendFax() { throw new Error("not supported"); }     // forced lie
  copy() { return ""; }                               // forced silence?
}
```

And the printing-only client must depend on all of it:

```typescript
class PrintingService {
  constructor(private device: OfficeDevice) {} // really only needs print()
}
```

Feel the three costs compounding:

1. **Implementers lie.** `BasicPrinter` signs for scan/fax it cannot
   do — stubs throw (runtime surprises replacing compile-time truth)
   or no-op silently (worse).
2. **Clients over-depend.** The printing service's change radius now
   includes fax-number rules it never calls.
3. **Growth edits everyone.** Add “staple” to the contract and *every*
   device and client rebuilds — including pure printers.

**Pause and predict:** a new device arrives that prints and scans but
cannot fax. With this interface, what must its class look like — and
what happens the first time a client calls the fax method on it?

---

## 2. Concept explanation

### 2.1 ISP precisely: no forced dependencies

> **Clients should not be forced to depend on methods they do not use —
> and implementers should not be forced to sign contracts they cannot honor.**

Two audiences, one principle:

- **Client side:** depend only on the role you call (`Printable` for
  printing, not a four-method device).
- **Implementer side:** implement only contracts you can fulfill
  completely — no stubs, no surprise throws, no empty no-ops.

### 2.2 Role-based segregation: split by client, not by class

Segregation cuts interfaces along **who uses them for what job**:

```text
Fat:        OfficeDevice  (print, scan, fax, copy)
Roles:      Printable     (print)
            Scannable     (scan)
            Faxable       (sendFax)
            Copyable      (copy)
Devices:    BasicPrinter        → Printable
            AllInOnePrinter     → all four, honestly
Clients:    PrintingService     → Printable only
            ScanningService     → Scannable only
```

Implementations *compose* roles; clients *consume* one role. The cut
is drawn from client jobs (Stage 1, Lesson 01's filtering — actors and
their asks), never from implementer internals.

### 2.3 Fat-interface symptoms (diagnose before splitting)

- methods implemented as `throw new Error("not supported")` — stubs;
- methods returning defaults/empty values nobody asked for;
- clients holding the interface but calling one method — grep the
  call sites: unused surface is the measurement;
- interface changes forcing edits in classes that never use the
  changed method;
- “just add it to the interface” growth with default no-op bodies.

Any two symptoms together justify the segregation conversation.

### 2.4 The LSP connection (why this lesson follows LSP)

Forced stubs are **weakened postconditions**: the contract promises
`scan()` works; the basic printer's scan throws. ISP prevents the
situation structurally — no device signs for scan unless it can scan,
so no client can be surprised. Segregated contracts are LSP hygiene
applied at signature-design time (Stage 3, Lesson 04's gates).

### 2.5 When NOT to segregate

Segregation is a budget too (Stage 1, Lesson 06):

- **One implementer, one client, stable shape:** a single small
  interface is simpler and honest — splitting adds ceremony with
  zero variation pressure.
- **Roles that always travel together:** if every client and every
  implementer genuinely uses/does all methods, the fat contract is
  the true contract; splitting is fragmentation.
- **Speculative roles:** inventing `Staplable` before stapling exists
  is the §2.3 plugin disease in miniature.

Test before splitting: *name a real implementer or client that the
fat contract currently forces to pretend.* No name, no split.

### 2.6 What ISP does not solve

- It does not design the roles: wrong cuts (by internal step instead
  of client job) recreate fatness at smaller scale.
- Small interfaces do not fix low cohesion inside implementations
  (Stage 1, Lesson 03 still applies per class).
- It is not “one method per interface” dogma: a role interface may
  legitimately carry its method *family* (connect/read/write for a
  stream client) when one client genuinely uses them all.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/office-devices/`](./examples/office-devices/README.md).

### Step A — Role contracts, one promise each

```typescript
export interface Printable {
  print(document: string): string;
}

export interface Scannable {
  scan(document: string): string;
}

export interface Faxable {
  sendFax(number: string, document: string): string;
}

export interface Copyable {
  copy(document: string): string;
}
```

### Step B — Implementations sign only what they can do

```typescript
export class BasicPrinter implements Printable {
  public print(document: string): string {
    return `PRINTED: ${requireNonBlankText(document, "Document")}`;
  }
  // No scan/fax/copy members exist — honesty by construction.
}

export class AllInOnePrinter implements Printable, Scannable, Faxable, Copyable {
  public print(document: string): string { /* ... */ }
  public scan(document: string): string { /* ... */ }
  public sendFax(number: string, document: string): string { /* digits validated */ }
  public copy(document: string): string { /* ... */ }
}
```

### Step C — Clients depend on one role each

```typescript
export class PrintingService {
  #printer: Printable; // ← the whole dependency surface

  constructor(printer: Printable) {
    if (printer == null) throw new Error("A printer is required.");
    this.#printer = printer;
  }

  public printDocument(document: string): string {
    return this.#printer.print(requireNonBlankText(document, "Document"));
  }
}

export class ScanningService {
  #scanner: Scannable; // a BasicPrinter cannot even be passed here
  // ... scanDocument symmetric
}
```

The type system now refuses `new ScanningService(basicPrinter)` at
compile time — the §1 runtime surprise is *unrepresentable*.

**Read the class diagram as:** "four one-method contracts; one device
signs one, the all-in-one signs four; each service's arrow lands on
exactly the role it calls. No arrow crosses a capability its client
never uses." The printing flow is drawn in
[`diagrams/02-printing-sequence.md`](./diagrams/02-printing-sequence.md);
fat-vs-segregated comparison in
[`diagrams/03-fat-vs-segregated.md`](./diagrams/03-fat-vs-segregated.md).

```mermaid
classDiagram
    class Printable {
        <<interface>>
        +print(document) String
    }
    class Scannable {
        <<interface>>
        +scan(document) String
    }
    class Faxable {
        <<interface>>
        +sendFax(number, document) String
    }
    class Copyable {
        <<interface>>
        +copy(document) String
    }
    class BasicPrinter {
        +print(document) String
    }
    class AllInOnePrinter {
        +print(document) String
        +scan(document) String
        +sendFax(number, document) String
        +copy(document) String
    }
    class PrintingService {
        -printer
        +printDocument(document) String
    }
    class ScanningService {
        -scanner
        +scanDocument(document) String
    }
    Printable <|.. BasicPrinter
    Printable <|.. AllInOnePrinter
    Scannable <|.. AllInOnePrinter
    Faxable <|.. AllInOnePrinter
    Copyable <|.. AllInOnePrinter
    PrintingService --> Printable : depends on role only
    ScanningService --> Scannable : depends on role only
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Fat `OfficeDevice` (§1) | One contract to learn; valid while every device does everything | Forced stubs/throws; clients over-depend; growth edits all | Rejected once partial devices exist — they already do |
| **Chosen:** role-segregated contracts | Honest signing both sides; services depend on one method; fakes are one-method literals | More interfaces to name/wire; discipline to cut by client job | Chosen — partial implementers are real here |
| Optional methods (`scan?()`) in one interface | One contract, honest-ish optionality | Clients must null-check capabilities everywhere; compile-time honesty lost | Rejected: optionality contagion |
| Splitting by implementer internals (PrintEngine, ScanEngine exposed directly) | Deep access | Clients coupled to mechanisms — the §2.2 inversion | Rejected: roles are client jobs, not organ charts |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. Four role interfaces: `Printable`, `Scannable`, `Faxable`, `Copyable`
   (one method each, shared non-blank validation helper).
2. `BasicPrinter` implements `Printable` only;
   `AllInOnePrinter` implements all four with per-role validation
   (fax number digits/`+`).
3. `PrintingService(Printable)` and `ScanningService(Scannable)` —
   null-guarded, validate-then-delegate, role surface only.

Build it in small steps:

1. **Fat first (on paper).** Write §1's interface + stub printer.
   List every forced lie — that list is your segregation map.
2. **Cut by client.** One interface per client job actually present.
3. **Honest implementers.** Basic printer: terminal `}` after `print`.
   Try (mentally) passing it to `ScanningService` — read the compiler error.
4. **All-in-one.** Sign all four; validate per role.
5. **Fake proof.** Literal one-method fakes drive both services;
   predict the call log before running.

Final design: [`examples/office-devices/src/all-in-one-printer.ts`](./examples/office-devices/src/all-in-one-printer.ts)
(plus role files, `basic-printer.ts`, services, `validation.ts`) with
tests in
[`examples/office-devices/tests/office-devices.test.ts`](./examples/office-devices/tests/office-devices.test.ts).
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

| ISP claim | Test(s) |
|---|---|
| Honest partial implementation | `BasicPrinter` satisfies `Printable`; `"scan" in printer === false`, no fax member exists to surprise clients |
| Full implementation per role | all-in-one through four separate role references, each formatting its own way |
| Client surface minimality | recording fakes: printing service calls only `print`, scanning only `scan` |
| Validation at seams | blank documents/numbers rejected by devices *and* pre-delegation by services (empty fake logs) |
| Construction guards | null printer/scanner rejected |

Edge cases deliberately covered: fax-number shape (`+` allowed, letters
refused), whitespace trimming via shared helper. Not tested: hardware
failure modes — irrelevant to contract shape, and the reason clients
depend on roles rather than devices.

---

## 7. Design decisions and notes

- **Decision made:** four one-method role contracts cut by client job;
  basic device signs one, all-in-one signs four; services depend on
  exactly one role each; shared validation helper keeps rules uniform.
- **Alternatives rejected:** fat office-device interface, optional
  methods everywhere, internals-shaped split — reasons in §4.
- **Local note:** [001-office-device-segregation](./design-decisions/001-office-device-segregation.md)
- **Design review in one breath:** grep the client for members it
  never calls and the implementer for methods it always throws from.
  Either list non-empty ⇒ the contract wants cutting; both empty ⇒
  leave it alone (§2.5).

---

## 8. Common mistakes / code smells

- **God interface.** Every capability accretes into one contract
  because “devices might need it someday” — stubs multiply per class.
- **Stub/throw implementations.** `throw "not supported"` bodies are
  LSP violations (§2.4) wearing ISP symptoms — cut the contract.
- **Optional-method contagion.** `scan?()` everywhere → null-checks at
  every call site; capability questions belong in the type.
- **Split by implementer.** Interfaces mirroring internal engines
  (`PrintEngineInternal`) instead of client roles (§2.2) — clients
  inherit mechanisms they never asked for.
- **One-method dogma.** Splitting a genuinely co-used method family
  (connect/read/write for one stream client) into three interfaces
  nobody can use separately — fragmentation, not segregation.
- **Segregation without a forcing example.** No partial implementer
  and no single-role client exists, yet four contracts appear —
  §2.5's evidence test fails; wait.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. `BasicPrinter` must implement §1's fat interface. Name the two lies
   it is forced into and the LSP gate each breaks.
   <details><summary>Answer</summary>`scan()`/`sendFax()` must throw or
   no-op: weakened postconditions (contract promises working methods).
   Runtime surprises replace compile-time honesty.</details>
2. Why is `ScanningService(basicPrinter)` *impossible* after segregation
   — and is that a feature or a limitation?
   <details><summary>Answer</summary>Feature: `BasicPrinter` doesn't
   implement `Scannable`, so the type system refuses the mismatch at
   compile time instead of failing at fax-time.</details>
3. The all-in-one implements four interfaces. Does ISP want it split
   into four classes?
   <details><summary>Answer</summary>No: segregation constrains
   *contracts and client dependencies*, not implementer count. One
   class may honestly sign many roles.</details>
4. Code review finds a client holding `OfficeDevice` but calling only
   `copy()`. ISP diagnosis + fix?
   <details><summary>Answer</summary>Fat-interface over-dependence:
   narrow the client's type to `Copyable` (segregate or retype) —
   its change radius shrinks to copy-relevant edits only.</details>
5. Small modification: a new capability “staple” arrives for all-in-ones
   only. Fat-contract world vs. segregated world — edit lists?
   <details><summary>Answer</summary>Fat: add to interface, every
   implementer/client rebuilds (basic printers stub again). Segregated:
   add `Staplable` contract; only all-in-ones sign it; nobody else edits.</details>

Then do the exercise:
[01-media-players](./exercises/01-media-players.md) — segregate a media
device by client role. Its complete reference solution is always in
[`solutions/`](../../../solutions/03-design-principles/05-solid-isp/01-media-players/README.md).

---

## 10. Further reading and references

- [SOLID quick reference](../../../reference/design-principles/solid.md)
  — ISP beside its siblings (each its own lesson now)
- [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
  — stating small role contracts
- [Glossary](../../../docs/glossary/glossary.md) — ISP row
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [04-solid-lsp](../04-solid-lsp/README.md)
- Next lesson: [06-solid-dip](../06-solid-dip/README.md) — depending on
  these small contracts inward, formalized

## Completion check

- [ ] I can spot fat-interface symptoms in stubs and unused client surface.
- [ ] I can cut contracts by client role and justify each cut.
- [ ] I can say when *not* to segregate (§2.5 evidence test).
- [ ] I ran the tests and can explain the compile-time refusal proof.
- [ ] I reviewed optional-method contagion risks.
- [ ] I completed the exercise without copying the office-device solution.
