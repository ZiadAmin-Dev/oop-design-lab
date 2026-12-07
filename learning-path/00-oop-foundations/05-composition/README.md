# Lesson: Composition

Composition: Has-A vs. Is-A, building objects from collaborators,
constructor injection, independent variation, sharing parts.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

> Delegation — *how* a composed object forwards messages with added
> value — is the **next** lesson. This lesson is only about *structure*:
> what an object is made of, and where its parts come from.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/05-composition/`
- **Prerequisites:** [Lesson 03 — Inheritance](../03-inheritance/README.md) and
  [Lesson 04 — Polymorphism](../04-polymorphism/README.md) (parts plug in
  through contracts — dispatch is how swaps take effect).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- decide Has-A vs. Is-A out loud, and reject false is-a relationships;
- build an object from constructor-injected collaborators typed by interfaces;
- vary each part independently — no combinatorial subclasses;
- share one part instance between wholes, and say when that is safe;
- draw composition honestly (associations vs. ownership diamonds).

---

## 1. Problem / motivation

Lesson 03's converters worked — until requirements grew in three
*independent* directions at once:

- validation: **strict** (format must match) or **lenient** (any);
- content conversion: **per format** (PDF→TXT, DOCX→PDF, uppercase…);
- output style: **plain** or **shouted**.

The inheritance answer fuses choices into classes:

```text
PdfStrictPlainConverter     PdfStrictShoutConverter
PdfLenientPlainConverter    PdfLenientShoutConverter
DocxStrictPlainConverter    ... one subclass per combination
```

2 validators × N converters × 2 writers = an explosion of near-identical
subclasses, none of which changes independently. The choices were never
a family tree — they are *parts*.

**Pause and predict:** which of these three choices must ever change
*together*? If the answer is "never", what structure keeps them apart?

The composition answer: **assemble the behavior from collaborating
objects — one per choice — and hold them by contract.**

---

## 2. Concept explanation

### 2.1 Has-A: the honest sentence test

Ask of any two candidates (whole, part): *"A whole **is a** part?"* If
that sentence is false or absurd, inheritance is wrong no matter how
many methods the part has. The true sentence is usually:

- A pipeline **has a** validator, a reader, a converter, a writer.
- A car **has an** engine (never: a car *is an* engine).
- A coffee machine **has a** grinder, boiler, brewer (Lesson 05's exercise).
- A stack **has** ordered elements — but is not substitutable for a list.

That test — say the is-a sentence out loud and try to defend it as a
*behavioral* promise forever — is the whole decision procedure.

### 2.2 Composition: wholes made of parts

**Composition** (in the design sense used here) means an object's
behavior is achieved by *holding and using* collaborator objects. The
whole does not inherit part behavior; it **contains** parts and works
through them. Parts keep their own single jobs ("checks a document",
"converts content") and their own tests.

UML footnote, because diagrams must stay honest: with a filled diamond
(`*--`) UML claims the whole owns the part's lifecycle. Our parts are
supplied from outside and may be shared between wholes, so the lab
diagrams draw plain associations ("delegates to" / "has-a") instead of
ownership diamonds. Structure first, diamond only when lifecycle truly
belongs to the whole.

### 2.3 Constructor injection: parts arrive by contract

Parts enter through the constructor, typed by **interfaces**:

```typescript
new DocumentPipeline(validator, metadataReader, contentConverter, outputWriter)
```

Three consequences, all load-bearing:

1. **The whole depends on contracts, not concrete classes** — any
   implementation fits, including test doubles (Lesson 06 uses this).
2. **Assembly is explicit** — somewhere, a human wires parts together.
   (Stage 4 formalizes this as manual DI / Composition Root; here it is
   simply `new` at the call site.)
3. **Missing parts fail at construction** — runtime guards complement
   the types for JavaScript callers, so a half-built whole cannot exist.

### 2.4 Independent variation: the payoff

With parts, each axis of change lives in exactly one class:

| Change | Inheritance cost | Composition cost |
|---|---|---|
| New writer style | Subclass per converter × style | One new writer class |
| Lenient validation | Subclass per converter | One lenient validator, reused everywhere |
| New format | One subclass (this axis alone was fine) | One new content converter |

Combinations are free at assembly time; classes are not multiplied.
This is the structural reason composition replaced the hierarchy here.

### 2.5 Sharing parts: lifetime is a design choice

Because parts arrive from outside, one instance can serve many wholes
(the lab tests share one converter between two pipelines). Sharing is
safe when the part is stateless or its state is meant to be shared;
dangerous when hidden state accumulates unexpectedly. Ownership —
who creates, who may replace, who outlives whom — must be a conscious
choice, drawn honestly (§2.2), not an accident of `new`.

### 2.6 Composition vs. inheritance in one table

| | Inheritance (Lesson 03) | Composition (this lesson) |
|---|---|---|
| Claim | Is-A subtype | Has-A parts |
| Variation | Subclass per kind; axes fuse | Swap parts; axes independent |
| Coupling | Subclass ↔ base internals (fragile base) | Whole ↔ part contracts only |
| Reuse | White-box (extend internals) | Black-box (use through interface) |
| Cardinality | One base chain | Many collaborators at once |

### 2.7 What composition does not solve

- It does not remove the need for contracts — parts without interfaces
  are not swappable, they are merely adjacent.
- Wiring/indirection is real cost: only compose where variation,
  reuse, or testability pays for it.
- It does not fix a bad decomposition: four muddled parts are four
  problems. (How the whole *uses* its parts — forwarding with added
  value — is Lesson 06: Delegation.)

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/document-pipeline/`](./examples/document-pipeline/README.md) —
the Lesson 03 problem, restructured.

### Step A — Parts by contract

```typescript
export interface DocumentValidator {
  validate(document: SourceDocument): void;
}
export interface ContentConverter {
  convert(content: string): string;
}
// MetadataReader, OutputWriter: same one-method shape.

export class FormatContentValidator implements DocumentValidator { /* ... */ }
export class PdfToTextContentConverter implements ContentConverter { /* ... */ }
```

### Step B — The whole: holds parts, owns only assembly rules

```typescript
export class DocumentPipeline {
  #validator: DocumentValidator;
  #metadataReader: MetadataReader;
  #contentConverter: ContentConverter;
  #outputWriter: OutputWriter;

  constructor(
    validator: DocumentValidator,
    metadataReader: MetadataReader,
    contentConverter: ContentConverter,
    outputWriter: OutputWriter,
  ) {
    if (validator == null) throw new Error("A validator is required.");
    if (metadataReader == null) throw new Error("A metadata reader is required.");
    if (contentConverter == null) throw new Error("A content converter is required.");
    if (outputWriter == null) throw new Error("An output writer is required.");

    this.#validator = validator;
    this.#metadataReader = metadataReader;
    this.#contentConverter = contentConverter;
    this.#outputWriter = outputWriter;
  }

  public convert(document: SourceDocument): ConversionResult {
    // Delegation in fixed order — studied deeply in Lesson 06.
    const steps: string[] = [];
    steps.push("validate");
    this.#validator.validate(document);
    steps.push("readMetadata");
    const metadata = this.#metadataReader.readMetadata(document);
    steps.push("convertContent");
    const converted = this.#contentConverter.convert(document.content);
    steps.push("writeOutput");
    const output = this.#outputWriter.writeOutput(converted);
    return { output, metadata, steps: [...steps] };
  }
}
```

### Step C — Assembly is where variation lives

```typescript
const pdfPipeline = new DocumentPipeline(
  new FormatContentValidator("PDF"),
  new SimpleMetadataReader(),
  new PdfToTextContentConverter(),
  new IdentityOutputWriter(),
);

const shoutyUppercase = new DocumentPipeline(
  { validate: () => undefined },                          // lenient, inline
  new SimpleMetadataReader(),
  { convert: (content) => content.toUpperCase() },        // any converter
  { writeOutput: (converted) => `${converted}!` },        // shouty writer
);
```

**Read the class diagram as:** "`DocumentPipeline` *has* four
collaborators typed by one-method interfaces. Concrete parts implement
one contract each; the pipeline depends on contracts, so parts swap,
share, and fake freely. Plain arrows — parts are supplied, not owned."
Collaboration flow and the inheritance comparison are drawn in
[`diagrams/`](./diagrams/README.md).

```mermaid
classDiagram
    class DocumentPipeline {
        -validator
        -metadataReader
        -contentConverter
        -outputWriter
        +convert(document) ConversionResult
    }
    class DocumentValidator {
        <<interface>>
        +validate(document) void
    }
    class ContentConverter {
        <<interface>>
        +convert(content) String
    }
    class FormatContentValidator {
        +validate(document) void
    }
    class PdfToTextContentConverter {
        +convert(content) String
    }
    DocumentPipeline --> DocumentValidator : has-a
    DocumentPipeline --> ContentConverter : has-a
    DocumentValidator <|.. FormatContentValidator
    ContentConverter <|.. PdfToTextContentConverter
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Inheritance (Lesson 03) | Shared skeleton in base; polymorphic calls | Axes fuse into combination subclasses; fragile base; one chain | Right for single-axis subtype variation; wrong here (three axes) |
| **Chosen:** composition of contract-typed parts | Axes independent; parts shared/reused/faked; assembly explicit | Wiring at construction; indirection when tracing calls | Chosen for this lesson |
| God converter with option flags | No wiring; one class | Flags multiply internal branches; pieces untestable alone | Rejected: `if`-chain pain in modern dress |
| Function values as parts | Lightweight for pure steps | Stateful steps (format-expecting validator) want objects | Fine later for stateless steps; objects teach the general shape |

Decision rule to carry forward: **inherit for proven subtyping;
compose for proven independence.** Say the is-a sentence out loud —
if it needs defending, compose.

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. Four one-method step interfaces.
2. Default parts: `FormatContentValidator`, `SimpleMetadataReader`,
   `IdentityOutputWriter`, PDF/DOCX content converters.
3. `DocumentPipeline`: four injected collaborators, null-guarded,
   private; `convert` delegating in fixed order with step recording.

Build it in small steps:

1. **Contracts first.** One sentence per part's promise before any class.
2. **One part end-to-end.** A validator + a fake converter object
   literal in a scratch pipeline — feel the contract, not the class.
3. **The whole.** Constructor guards, private fields, delegation order.
4. **Swap test.** Change only the converter; predict what changes
   (output) and what must not (steps, metadata).
5. **Cross-combination test.** Lenient validator + uppercase converter +
   shout writer. Ask: which inheritance class would this have needed?

Final design: [`examples/document-pipeline/src/document-pipeline.ts`](./examples/document-pipeline/src/document-pipeline.ts)
(with `default-steps.ts` and content converters) and tests in
[`examples/document-pipeline/tests/document-pipeline.test.ts`](./examples/document-pipeline/tests/document-pipeline.test.ts).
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

| Composition idea | Test(s) |
|---|---|
| Fixed delegation order | steps recorded in order; shared log proves the part sequence |
| Swap one part | only converter changed → output changes, steps/metadata stable |
| Independent axes | lenient + uppercase + shout combination a hierarchy cannot express cleanly |
| Sharing | one converter instance serves two pipelines with identical results |
| Construction guards | null validator/writer rejected at run time |
| Part behavior | PDF header rejection surfaces through the whole |

Edge cases deliberately covered: object-literal collaborators (contracts
are structural), shared instances, fail-fast (later parts uncalled —
proved here as assembly behavior; Lesson 06 names it delegation).
Not tested: async steps, part lifecycles beyond sharing (later stages).

---

## 7. Design decisions and notes

- **Decision made:** pipeline composed of four interface-typed parts
  injected at construction; parts supplied externally (may be shared);
  diagrams use associations, not ownership diamonds.
- **Alternatives rejected:** Lesson 03 hierarchy for this requirement
  shape, god-converter flags, function-only parts — reasons in §4.
- **Local note:** [001-document-pipeline-design](./design-decisions/001-document-pipeline-design.md)
- **Design review in one breath:** coupling runs pipeline → contracts
  only; each part is describable in one sentence; assembly is explicit
  — the seed of Stage 4's Composition Root.

---

## 8. Common mistakes / code smells

- **False is-a inheritance.** "It has methods I want" is not subtyping.
  Say the sentence aloud; if you must facetiously defend it, compose.
- **Combinatorial subclasses.** A family tree that is really a grid of
  independent choices (formats × writers × validators) — decompose
  into parts instead.
- **Exposed parts.** Public fields for collaborators let callers swap
  parts mid-flight and void the whole's guarantees. Parts stay private;
  variation happens at construction.
- **Concrete part types in the whole.** Depending on `PdfToTextContentConverter`
  instead of `ContentConverter` welds the whole to one part — swaps die.
- **God coordinator.** A whole that grows format logic, flags, and
  calculations stops being an assembly and becomes the old god class.
- **Diamond misuse in diagrams.** Drawing `*--` ownership for externally
  supplied, shareable parts misstates the lifecycle. Draw what is true.
- **Premature decomposition.** Interfaces for every internal line with
  no variation in sight is speculative wiring. Compose at real seams.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. "A pipeline *is a* validator" — true or false? What is honest?
   <details><summary>Answer</summary>False. A pipeline *has a* validator
   (among four parts). Has-a ⇒ composition.</details>
2. Why does changing only the content converter change nothing else
   in the pipeline?
   <details><summary>Answer</summary>The pipeline depends on the
   `ContentConverter` contract, not the concrete class. Parts are
   independent axes by structure.</details>
3. When is inheritance still the honest choice over composition?
   <details><summary>Answer</summary>When a true behavioral subtype
   exists with a genuinely shared skeleton/state (Lesson 03) — e.g.
   every converter *is a* converter following one workflow.</details>
4. One converter instance serves two pipelines in the tests. When is
   sharing a part unsafe?
   <details><summary>Answer</summary>When the part carries mutable
   per-use state that must be isolated per whole. Stateless (or
   deliberately shared-state) parts share safely; stateful ones need
   an ownership decision.</details>
5. Small modification: output must become JSON. Composition answer?
   <details><summary>Answer</summary>Add a `JsonOutputWriter implements
   OutputWriter` and pass it at assembly. Pipeline, callers, and other
   parts are untouched.</details>

Then do the exercise:
[01-coffee-machine](./exercises/01-coffee-machine.md) — compose a
machine from grinder, boiler, and brewer. Its complete reference
solution is always in
[`solutions/`](../../../solutions/00-oop-foundations/05-composition/01-coffee-machine/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
  — contracts that make parts swappable
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  associations vs. composition diamonds, honestly drawn
- [Glossary](../../../docs/glossary/glossary.md) — composition, dependency,
  coupling terms
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [04-polymorphism](../04-polymorphism/README.md)
- Next lesson: [06-delegation](../06-delegation/README.md) — how the whole
  actually *uses* its parts, message by message

## Completion check

- [ ] I can run the Has-A/Is-A sentence test unprompted.
- [ ] I can assemble an object from constructor-injected parts.
- [ ] I can say when inheritance still wins (single-axis subtyping).
- [ ] I ran the tests and can explain swap/share/fail-fast proofs.
- [ ] I reviewed diagrams for honest ownership claims.
- [ ] I completed the exercise without copying the pipeline solution.
