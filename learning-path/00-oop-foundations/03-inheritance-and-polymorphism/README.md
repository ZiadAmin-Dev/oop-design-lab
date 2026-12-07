# Lesson: Inheritance and Polymorphism

Inheritance and polymorphism: overriding, runtime dispatch, abstract
classes, interfaces, subtyping, upcasting/downcasting, limitations.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/03-inheritance-and-polymorphism/`
- **Prerequisites:** [Lesson 01](../01-classes-and-objects/README.md) (classes,
  objects, instance/static) and
  [Lesson 02](../02-encapsulation-and-abstraction/README.md) (hidden state,
  public interface vs. implementation).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)
- **Scenario notes used:** [`scenario-ideas.md`](./scenario-ideas.md)

**By the end of this lesson you should be able to:**

- explain inheritance as "is-a subtype with shared behavior", not code copying;
- override a method and predict which implementation runs (runtime dispatch);
- choose between an abstract class and an interface for a given variation;
- use a subclass through a base-type reference safely (upcasting), and
  recognize why downcasting with `as` is dangerous;
- name inheritance's limitations and when composition is the better tool
  (Lesson 04).

---

## 1. Problem / motivation

A tool must convert documents between formats: PDF→TXT, DOCX→PDF, and
more formats every few months. Every conversion shares most of its
workflow:

1. validate the input format and content;
2. read basic metadata;
3. convert the content (the part that really differs);
4. write the output.

The quick version is one growing function with `if` chains:

```typescript
function convert(format: string, content: string): string {
  if (format === "PDF") {
    // validate, metadata, PDF-specific conversion, output...
  } else if (format === "DOCX") {
    // validate AGAIN, metadata AGAIN, DOCX-specific conversion...
  }
  // Next format: copy the whole block again and edit carefully.
}
```

Feel the pain:

1. **The shared skeleton is copied per format.** Fix validation once?
   You must fix it in every branch — or forget one.
2. **Adding a format means editing the central function**, risking the
   formats that already work. The code is closed for extension.
3. **Callers must know the format strings** and pick the right branch
   themselves; the knowledge of "how PDF converts" lives far from the
   PDF code.

The OOP response in this lesson: **put the shared skeleton in a base
class once, let each format supply only its varying step, and let
callers work with the base type.** That is inheritance used for
*behavioral subtyping* — not for copying code.

**Pause and predict:** if a new format arrives tomorrow, how many
existing branches must you touch with the `if`-chain design? With a
base class and one new subclass?

---

## 2. Concept explanation

### 2.1 Inheritance: is-a subtype

**Inheritance** lets a class (`PdfToTextConverter`) extend another class
(`DocumentConverter`) and reuse its state and behavior, adding or
specializing only what differs. The subclass instance *is a* converter:
it can be used everywhere a converter is expected.

Mechanics in TypeScript:

- `class PdfToTextConverter extends DocumentConverter { ... }`
- A subclass constructor must call `super(...)` (the base constructor)
  before using `this`. Base constructors come first, always.
- Members marked `protected` are available to subclasses but not to
  outside callers — the natural visibility for template steps.
- A base class with an abstract constructor is `protected` here so only
  subclasses instantiate it (indirectly, with fixed formats).

Inheritance is a *design promise* ("every PDF converter can stand in for
a generic converter"), not a copy-paste tool. If the promise is false,
inheritance is the wrong tool (§2.7).

### 2.2 Overriding and runtime dispatch (polymorphism)

A subclass may **override** a base method: same name and signature,
different behavior. Mark it with `override` (our labs enable
`noImplicitOverride`, so a forgotten keyword is a compile error, not a
silent new method).

When code calls `converter.convertContent(...)` through a base-typed
reference, JavaScript/TypeScript chooses the method of the **actual
object** at run time. This is **runtime dispatch** — the heart of
polymorphism: one call shape, behavior decided by the object.

### 2.3 Abstract classes and the template method

An **abstract class** cannot be instantiated directly
(`new DocumentConverter(...)` is a compile error) and may declare
**abstract methods** — signatures with no body that every subclass must
implement. The base class uses them inside its own concrete methods.
That pattern is the **template method**: the base fixes the algorithm's
skeleton; subclasses fill the varying steps.

Use an abstract class when subclasses genuinely share *state or a fixed
workflow* — here, the formats and the four-step skeleton.

### 2.4 Interfaces: contracts without shared state

An **interface** (`interface` in TypeScript) is a pure contract: names
and types, no implementation, no state. Use it when implementations
share only a capability — "anything that can be previewed", "anything
that can be stored" — and need not share a workflow or fields.

The converter lab uses both deliberately: `SourceDocument` and
`ConversionResult` are interfaces (shapes handed across the boundary);
`DocumentConverter` is an abstract class (shared skeleton + state).
Choosing between them is choosing *what is actually shared*.

### 2.5 Subtyping and upcasting

Assigning a subclass instance to a base-typed variable is an **upcast**:

```typescript
const converter: DocumentConverter = new PdfToTextConverter();
```

It is safe because every `PdfToTextConverter` honors the converter
contract, and callers may use only base members (`convert`, formats).
Lists mix subtypes freely: `DocumentConverter[]` holding PDF, DOCX, and
future converters, each dispatched at run time. New formats then extend
the system without editing caller code.

### 2.6 Downcasting: `instanceof` narrowing vs. `as`

Going back down — from base reference to subclass type — is a
**downcast**. TypeScript offers two very different tools:

- **`instanceof` narrowing (safe):** `if (converter instanceof PdfToTextConverter)`
  proves the actual class at run time; inside the branch the compiler
  knows the subtype. Outside code branches only when it truly needs
  PDF-specific behavior.
- **`as` assertion (unsafe):** `converter as PdfToTextConverter` tells
  the compiler "trust me" with *no run-time check*. If the object is
  really a DOCX converter, later calls fail confusingly. Reach for
  `as` only at boundaries you have just verified — and prefer
  `instanceof` or restructuring the design so the cast is unnecessary.

A design that needs downcasts everywhere usually wants polymorphism
pushed further (base behavior) or composition (next lesson).

### 2.7 Limitations — when inheritance is the wrong tool

- **Fragile base class:** change a base method's behavior and every
  subclass feels it, including ones you forgot. Hierarchies deepen
  this coupling with each level.
- **Single chain:** a class extends one class. Two independent
  variations (format *and* compression, say) force awkward hierarchies
  or combinatorial subclasses — composition handles this better.
- **False is-a:** inheritance for code reuse ("a `Stack` is-a `List`,
  so inherit its methods") breaks when the subtype cannot honor the
  base contract. Reuse is not subtyping.
- **Substitutability duty:** every override must remain usable wherever
  the base is expected (same promises, no surprising refusals) — the
  Liskov idea, treated fully in Stage 3.

Rule of thumb for this curriculum: inherit when the subtype *is a*
behavioral subtype with a truly shared skeleton; compose when parts
vary independently (Lesson 04) or when you only wanted some methods.

### 2.8 What this does not solve

- It does not design the variations for you: picking *which* steps vary
  (here only `convertContent`) is the design work (§5).
- Abstract classes/interfaces alone do not guarantee good substitution;
  overrides can still break the base contract.
- Real PDF/DOCX parsing is out of scope — the lab uses in-memory
  sample content with fake headers to isolate the *design* lesson.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/document-converter/`](./examples/document-converter/README.md).
Below are its pieces in teaching order.

### Step A — The abstract base and its template method

```typescript
export abstract class DocumentConverter {
  public readonly sourceFormat: string;
  public readonly targetFormat: string;

  protected constructor(sourceFormat: string, targetFormat: string) {
    if (sourceFormat.trim().length === 0 || targetFormat.trim().length === 0) {
      throw new Error("Source and target formats must not be blank.");
    }
    if (sourceFormat === targetFormat) {
      throw new Error("Source and target formats must differ.");
    }
    this.sourceFormat = sourceFormat;
    this.targetFormat = targetFormat;
  }

  public convert(document: SourceDocument): ConversionResult {
    const steps: string[] = [];

    steps.push("validate");
    this.validate(document);

    steps.push("readMetadata");
    const metadata = this.readMetadata(document);

    steps.push("convertContent");
    const converted = this.convertContent(document.content);

    steps.push("writeOutput");
    const output = this.writeOutput(converted);

    return { output, metadata, steps: [...steps] };
  }

  protected abstract convertContent(content: string): string;
  // validate / readMetadata / writeOutput: concrete, overridable steps
}
```

Decision to notice: `convert` is concrete and fixed — validation and
order cannot be skipped by a subclass. Only the steps are overridable,
and only `convertContent` is compulsory.

### Step B — Subclasses override one step

```typescript
export class PdfToTextConverter extends DocumentConverter {
  constructor() {
    super("PDF", "TXT");
  }

  protected override convertContent(content: string): string {
    const header = /^%PDF-\d(\.\d)?\s*/;
    if (!header.test(content)) {
      throw new Error("Invalid PDF content: missing %PDF header.");
    }
    return content.replace(header, "").trim();
  }
}

export class DocxToPdfConverter extends DocumentConverter {
  constructor() {
    super("DOCX", "PDF");
  }

  protected override convertContent(content: string): string {
    return `%PDF-1.7\n${content.trim()}`;
  }
}
```

Each subclass fixes its formats via `super(...)` and supplies exactly
the varying behavior. Adding a format tomorrow = one new class; no
existing class is edited.

### Step C — Polymorphic use and safe narrowing

```typescript
const converters: DocumentConverter[] = [
  new PdfToTextConverter(),
  new DocxToPdfConverter(),
];

for (const converter of converters) {
  // The base type is all the caller needs; dispatch picks the override.
  const result = converter.convert(documentFor(converter));
}

// Only when PDF-specific behavior is truly required, narrow safely:
if (converter instanceof PdfToTextConverter) {
  converter.convert(pdfDocument); // compiler knows the subtype here
}
```

**Read the class diagram as:** "`DocumentConverter` is the abstract
base owning the template method and shared format state. Each subclass
is a subtype that overrides the one abstract step (and may override
hooks). Callers program to the base; dispatch selects the override."
(The convert interaction and dispatch steps live in
[`diagrams/`](./diagrams/README.md).)

```mermaid
classDiagram
    class DocumentConverter {
        <<abstract>>
        +String sourceFormat
        +String targetFormat
        +convert(document) ConversionResult
        #validate(document) void
        #readMetadata(document) String
        #convertContent(content) String
        #writeOutput(converted) String
    }
    class PdfToTextConverter {
        +convertContent(content) String
    }
    class DocxToPdfConverter {
        +convertContent(content) String
    }
    DocumentConverter <|-- PdfToTextConverter
    DocumentConverter <|-- DocxToPdfConverter
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| `if`-chain / central switch per format (§1) | No new types; fine for a one-off script | Skeleton copied per branch; every new format edits the center; callers own format knowledge | Rejected: does not scale past two formats |
| Interface only, no shared base (`interface Converter { convert(...) }`) | Implementations stay independent; multiple contracts possible | Validation, metadata, order, and format rules re-implemented (and possibly forgotten) per class | Right when *only* a capability is shared; here the skeleton genuinely is shared |
| **Chosen:** abstract base + template method | Skeleton and validation written once; new format = new subclass; callers program to the base | Subclasses are locked to this hierarchy; base changes affect all subtypes (fragile base risk) | Chosen for this lesson |
| Composition of step objects (validator, metadata reader, converter, writer as separate collaborators) | Steps vary independently; mix-and-match without hierarchy | More wiring; the fixed order must be assembled somewhere (a composer/orchestrator) | The Lesson 04 direction if steps start varying independently — noted in [`scenario-ideas.md`](./scenario-ideas.md) |

Rule used here: **abstract class when state + workflow are shared;
interface when only a contract is shared; composition when variations
are independent.** Revisit this choice per design, not by habit.

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. Abstract `DocumentConverter` with a `convert` template method:
   validate → readMetadata → convertContent → writeOutput, recording
   the step names in the result.
2. Validation: matching source format and non-blank content, enforced
   by the base before any conversion.
3. `PdfToTextConverter` and `DocxToPdfConverter` overriding only
   `convertContent` (plus `super(...)` with fixed formats).
4. Polymorphic use through `DocumentConverter[]`; optional hooks
   (`readMetadata`, `writeOutput`) overridable without breaking order.

Build it in small steps — try each step yourself before checking the lab code:

1. **Base first.** Write the abstract class, constructor guards, and
   template method with an abstract `convertContent`.
   *Pause:* why is the constructor `protected` and the class `abstract`?
2. **One subclass.** `PdfToTextConverter` with `super("PDF", "TXT")`
   and its override (remember the `override` keyword).
3. **Second subclass.** `DocxToPdfConverter` — note what you did *not*
   rewrite: validation, order, metadata.
4. **Polymorphic loop.** Put both in a `DocumentConverter[]` and convert
   through the base type. Predict each output before running.
5. **Narrowing.** Add an `instanceof` branch and compare it with an
   `as` assertion: which one can lie?

Final design: [`examples/document-converter/src/document-converter.ts`](./examples/document-converter/src/document-converter.ts)
(plus the two subclass files) with tests in
[`examples/document-converter/tests/document-converter.test.ts`](./examples/document-converter/tests/document-converter.test.ts).
Run them from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time, in this environment (Node `v24.15.0`,
npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2`): **8 tests passed,
0 failed**, and `tsc --noEmit` reported no errors. Re-run it yourself.

---

## 6. Tests

Tests assert observable behavior through the public API:

| Concept | Test(s) |
|---|---|
| Template method order | steps are exactly `validate, readMetadata, convertContent, writeOutput` |
| Hook overriding | subclass `writeOutput` changes output; skeleton order unchanged |
| Runtime dispatch / polymorphism | `DocumentConverter[]` of three converters produces each subclass behavior through base references |
| Safe narrowing | `instanceof PdfToTextConverter` branch converts a PDF document |
| Base validation | wrong format and blank content throw before conversion |
| Subclass validation | PDF header check throws from the override |
| Construction invariant | same source/target format rejected in base constructor |

Edge cases deliberately covered: a test-only converter subclass proving
the template (not the subclasses) owns the skeleton; a hook-overriding
converter proving order stability. Not tested (out of scope): real PDF/
DOCX parsing, and instantiating the abstract base (a compile-time
property — try `new DocumentConverter(...)` and watch `tsc` refuse).

---

## 7. Design decisions and notes

- **Decision made:** abstract `DocumentConverter` owns formats,
  validation, and the four-step template; subclasses override only
  `convertContent` (hooks optional); callers program to the base type;
  narrowing uses `instanceof`, never blind `as`.
- **Alternatives rejected:** central `if`-chain, interface-only
  converters, composition of steps (premature here) — reasons in §4.
- **Local note:** [001-document-converter-design](./design-decisions/001-document-converter-design.md)
- **Design review in one breath:** responsibilities are clear (base =
  workflow, subclass = format step); coupling is low for callers (base
  type only) but real for subclasses (fragile-base risk accepted and
  bounded: the hierarchy is one level deep); the design earns its
  inheritance because the skeleton is genuinely shared.

---

## 8. Common mistakes / code smells

- **Inheritance for reuse, not subtyping.** "It has methods I want" is
  not "it is-a". If a subclass must refuse or distort base behavior,
  the hierarchy is wrong (or composition is right — Lesson 04).
- **Deep hierarchies.** Level after level of overrides makes behavior
  hard to trace. Prefer one deliberate level; questioned depth is a smell.
- **Forgetting `super(...)` / misusing `this`.** In derived
  constructors, `super` comes before `this` — the compiler enforces it;
  work with it, not around it.
- **Overriding by accident.** Without `override` (and
  `noImplicitOverride`), a same-named method can silently fail to
  override due to a signature drift. Mark intentional overrides.
- **Blind downcasts.** `as Subclass` asserts without checking. Prefer
  `instanceof` narrowing, or better, push the behavior into the base
  contract so no cast is needed.
- **Fat abstract bases.** A base that grows unrelated features forces
  them on every subclass (fragile base class). Keep the base to the
  truly shared skeleton; extract variations (composition) instead.
- **Switching on type.** `if (x instanceof A) ... else if (x instanceof B)`
  in callers undoes polymorphism — a sign the behavior belongs behind
  a base/abstract method.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. `converter.convert(doc)` is called through a `DocumentConverter`
   reference holding a `PdfToTextConverter`. Which `convertContent`
   runs, and who decides?
   <details><summary>Answer</summary>The subclass override runs. The
   actual object's class decides at run time (runtime dispatch) — the
   declared base type only limits what callers may say.</details>
2. Why is `DocumentConverter` abstract rather than a plain class with a
   default `convertContent`?
   <details><summary>Answer</summary>There is no sensible default
   conversion step; abstract forces every subclass to supply its
   format's behavior and prevents instantiating a useless generic
   converter.</details>
3. When would an `interface` beat an abstract class here?
   <details><summary>Answer</summary>If converters shared only the
   capability `convert(...)` but no state or workflow — e.g. unrelated
   implementations from different subsystems. Then a contract-only
   interface avoids forcing a common base.</details>
4. What is wrong with `converter as PdfToTextConverter` when the object
   might be a DOCX converter?
   <details><summary>Answer</summary>`as` asserts without checking.
   The compiler believes you, run time does not — later PDF-specific
   calls fail confusingly. `instanceof` narrowing verifies first.</details>
5. Small modification: a third format needs *different validation*
   (not just different conversion). Where does that change belong, and
   what does it warn about the base class?
   <details><summary>Answer</summary>As an override of the `validate`
   hook in that subclass — but if several subclasses need divergent
   validation, the shared skeleton assumption is cracking: a fragile-base
   warning sign; composition of steps may be approaching.</details>

Then do the exercise:
[01-shapes](./exercises/01-shapes.md) — same ideas, new domain. Its
complete reference solution is always in
[`solutions/`](../../../solutions/00-oop-foundations/03-inheritance-and-polymorphism/01-shapes/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)
  — inheritance, `super`, `override`, abstract classes
- [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
  — contracts without shared state
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  reading the hierarchy diagram in §3
- [Glossary](../../../docs/glossary/glossary.md) — polymorphism,
  abstract class, interface
- [Learning method](../../../docs/overview/learning-method.md) —
  Guided Mode and what counts as understanding
- Previous lesson: [02-encapsulation-and-abstraction](../02-encapsulation-and-abstraction/README.md)
- Next lesson: [04-composition-and-delegation](../04-composition-and-delegation/README.md)

## Completion check

- [ ] I can explain the motivation (why the `if`-chain fails to grow).
- [ ] I can implement an abstract base with a template method and
      overriding subclasses in TypeScript.
- [ ] I can say when an interface or composition beats inheritance.
- [ ] I ran the tests and can explain dispatch/narrowing proofs.
- [ ] I reviewed the trade-offs, including fragile-base risk.
- [ ] I completed the exercise without copying the converter solution.
