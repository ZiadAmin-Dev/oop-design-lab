# Lesson: Composition and Delegation

Composition and delegation: Has-A vs. Is-A, composition vs. inheritance,
collaboration.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/04-composition-and-delegation/`
- **Prerequisites:** [Lesson 01](../01-classes-and-objects/README.md),
  [Lesson 02](../02-encapsulation-and-abstraction/README.md), and especially
  [Lesson 03 — Inheritance and Polymorphism](../03-inheritance-and-polymorphism/README.md)
  (this lesson revisits its converter with a different structure).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- decide, for a pair of classes, whether the honest relationship is
  **Is-A** (inheritance) or **Has-A** (composition);
- build an object from collaborators passed in at construction;
- explain delegation: an outer object forwards work to collaborators and
  adds sequencing/validation of its own;
- say when composition beats inheritance: independent variations,
  swappable parts, black-box reuse;
- read a composition diagram and a delegation sequence diagram.

---

## 1. Problem / motivation

Lesson 03 solved document conversion with inheritance: an abstract
`DocumentConverter`, one subclass per format. Now requirements grow —
and they grow in *independent* directions:

- validation can be **strict** (format must match) or **lenient**
  (accept anything);
- content conversion varies **per format**: PDF→TXT, DOCX→PDF, uppercase…
- output can be **plain** or **shouted** (exclamation added), today.

With the hierarchy, every combination needs its own subclass:

```text
PdfStrictPlainConverter
PdfStrictShoutConverter
PdfLenientPlainConverter
PdfLenientShoutConverter
DocxStrictPlainConverter
...                          ← 2 × 2 × 2 = 8 classes, and counting
```

Nine formats-times-options later, nobody can hold the hierarchy in their
head, and changing validation means hunting every subclass. The choices
are being *fused* into classes that should never have been fused.

**Pause and predict:** which of these choices — validator strictness,
content conversion, output style — ever need to change *together*?
If the honest answer is "never", they do not belong in one hierarchy.

The composition answer: **assemble the behavior from collaborating
objects, one per choice, and let a small coordinator delegate to them.**

---

## 2. Concept explanation

### 2.1 Has-A vs. Is-A: the decision test

Ask two questions about a candidate pair (whole, part):

1. **Is-A?** "A `PdfToTextConverter` *is a* `DocumentConverter`" — true,
   and usable everywhere a converter is expected, forever. ✔ inheritance
2. **Has-A?** "A pipeline *has a* validator, a converter, a writer" —
   true, and each part does its own job inside the whole. ✔ composition

Bad fits give themselves away:

- "A `Stack` *is a* `List`" — a stack *has* ordered elements, but it is
  not substitutable for a list (no random access promise). Composition.
- "A `Car` *has an* `Engine`" — never "a car is an engine". ✔ composition
- "A `Square` *is a* `Rectangle`" (Lesson 03 exercise) — holds
  behaviorally. ✔ inheritance was honest there.

**Rule:** inherit only for behavioral subtyping you can defend;
compose whenever the truthful sentence is "has-a" or "uses-a".

### 2.2 Composition: built from collaborators

**Composition** means an object achieves its behavior by *holding and
using* other objects. The parts are supplied at construction
(constructor injection — manual, no framework needed at this stage):

```typescript
new DocumentPipeline(validator, metadataReader, contentConverter, outputWriter)
```

Each collaborator is typed by an **interface** (its contract), so the
pipeline depends on contracts, not concrete classes. Any implementation
of the contract can be passed — including test doubles that record
calls, which is how the tests prove delegation (§6).

In everyday design language this is *composition*. (Strict UML uses a
filled diamond only when the whole owns the part's whole lifecycle;
here parts are supplied from outside and may be shared, so our diagrams
draw plain "delegates to" associations — see §3.)

### 2.3 Delegation: forwarding with added value

**Delegation** is the behavior that makes composition work: the outer
object receives a message and forwards part of it to a collaborator.
Good delegation is not a bare pass-through — the pipeline adds:

- **sequencing** (validate → read → convert → write, always in order);
- **guards** (a missing collaborator is rejected at construction);
- **assembly of the result** (steps recorded, output packaged).

If an outer method only forwards one-to-one forever, it adds nothing —
a smell (§8). If it orchestrates, delegates, and guarantees order, it
has earned its existence.

### 2.4 Composition vs. inheritance, honestly

| | Inheritance (Lesson 03) | Composition (this lesson) |
|---|---|---|
| Relationship claimed | Is-A subtype | Has-A collaborators |
| Variation | By subclass; combinations multiply classes | By swapping parts; choices stay independent |
| Coupling | Subclass knows base internals; fragile base | Whole knows only part contracts |
| Reuse style | White-box (see inside base) | Black-box (use parts through their interface) |
| Cardinality | One base class only | Many collaborators at once |
| Failure mode | Deep/fused hierarchies, false is-a | Wiring boilerplate, pass-through classes |

Neither is "the good one". The question is always: *what is actually
varying, and is a subtype relationship true?*

### 2.5 Collaboration: objects as message senders

Composition turns design into a conversation: the pipeline *sends
messages* (`validate(...)`, `convert(...)`) and collaborators answer.
Two healthy signs follow:

- dependencies point one way — collaborators do not call back into the
  pipeline (no cycles, no surprises);
- each collaborator has one job a stranger could describe in a sentence
  ("checks a document", "converts content") — the seed of the
  responsibility ideas in Stage 1.

### 2.6 What composition does not solve

- It does not remove the need for contracts: without interfaces,
  "swappable" parts are fiction.
- Delegation boilerplate is real cost — only compose where variation,
  reuse, or testability actually pays for it.
- It does not fix a bad decomposition: four collaborators with muddled
  jobs are four problems instead of one.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/document-pipeline/`](./examples/document-pipeline/README.md) —
the Lesson 03 problem rebuilt with composition. Compare the two.

### Step A — Step contracts (interfaces) and defaults

```typescript
export interface DocumentValidator {
  validate(document: SourceDocument): void;
}

export interface ContentConverter {
  convert(content: string): string;
}
// MetadataReader and OutputWriter follow the same one-method shape.

export class FormatContentValidator implements DocumentValidator {
  constructor(expectedFormat: string) { /* ... */ }
  public validate(document: SourceDocument): void { /* format + blank checks */ }
}

export class PdfToTextContentConverter implements ContentConverter {
  public convert(content: string): string { /* strip the fake header */ }
}
```

Each step is a tiny object with one job and one contract. None knows
the pipeline exists.

### Step B — The pipeline: holds parts, delegates in order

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

Notice what is *not* here: no format strings, no `if`s, no conversion
logic. The pipeline is a coordinator: order, guards, result assembly —
then delegation.

### Step C — Assembly: variation becomes a construction choice

```typescript
const pdfPipeline = new DocumentPipeline(
  new FormatContentValidator("PDF"),
  new SimpleMetadataReader(),
  new PdfToTextContentConverter(),
  new IdentityOutputWriter(),
);

const shoutyUppercase = new DocumentPipeline(
  { validate: () => undefined },                          // lenient
  new SimpleMetadataReader(),
  { convert: (content) => content.toUpperCase() },        // any content step
  { writeOutput: (converted) => `${converted}!` },        // shouty writer
);
```

Same pipeline class, unrelated combinations — including ones (lenient +
uppercase + shout) that would have needed their own subclass in
Lesson 03's hierarchy. The delegation interaction is drawn in
[`diagrams/02-pipeline-sequence.md`](./diagrams/02-pipeline-sequence.md).

**Read the class diagram as:** "`DocumentPipeline` *has* four
collaborators typed by one-method interfaces. Concrete step classes
implement one contract each; the pipeline depends on the contracts, so
parts swap freely. Associations are plain arrows — parts are supplied
from outside and may be shared, not owned for life."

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
    DocumentPipeline --> DocumentValidator : delegates to
    DocumentPipeline --> ContentConverter : delegates to
    DocumentValidator <|.. FormatContentValidator
    ContentConverter <|.. PdfToTextContentConverter
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Inheritance (Lesson 03) | Skeleton shared in base; familiar polymorphic calls | Combinations multiply into subclasses; base changes ripple; one chain only | Right when variation is truly subtype-shaped (one axis); wrong here — three axes vary independently |
| **Chosen:** composition of step collaborators | Each axis varies alone; parts reused and shared; test doubles plug in trivially; no hierarchy to fuse | Assembly wiring at construction; indirection to trace when debugging | Chosen for this lesson |
| One god-converter class with flags/options | No wiring; everything in one file | Flags multiply internal branches; every option knows every other; untestable in pieces | Rejected: the `if`-chain pain returns wearing options |
| Functions passed as values instead of objects | Lightweight for stateless steps | No place for stateful steps (a validator remembering its expected format wants an object) | Fine later for pure steps; objects teach the general shape here |

Decision rule to carry forward: **inherit for proven subtyping;
compose for proven independence.** When in doubt, ask the §2.1
questions out loud.

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. Four one-method step interfaces: `DocumentValidator`,
   `MetadataReader`, `ContentConverter`, `OutputWriter`.
2. Defaults: `FormatContentValidator`, `SimpleMetadataReader`,
   `IdentityOutputWriter`, plus PDF/DOCX content converters.
3. `DocumentPipeline` holding the four collaborators (constructor
   injection, null-guarded), delegating in fixed order and recording
   the step names.
4. Failure semantics: a throwing step stops the pipeline — later
   collaborators are never called.

Build it in small steps:

1. **Contracts first.** Write the four interfaces.
   *Pause:* what does each promise its caller, in one sentence?
2. **Default steps.** Implement validator/reader/writer and one content
   converter. Predict the pipeline output before wiring it.
3. **The pipeline.** Constructor guards, then `convert` as pure
   delegation + step recording. Notice: zero format knowledge.
4. **Swap test.** Rebuild the pipeline changing *only* the converter.
   Predict which outputs change and which (steps, metadata) do not.
5. **Recording fake.** Replace the converter with a test double that
   logs its input. Predict the log after a validator rejection.

Final design: [`examples/document-pipeline/src/document-pipeline.ts`](./examples/document-pipeline/src/document-pipeline.ts)
(with `default-steps.ts` and the two content converters) and tests in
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

| Concept | Test(s) |
|---|---|
| Delegation order | steps recorded in order; shared log proves validate → read → convert → write |
| Delegation happens | recording converter receives exact content once; its result is the pipeline output |
| Fail-fast delegation | validator throws → later collaborators never called (empty log) |
| Independent variation | swap only converter (PDF↔DOCX); mixed lenient+uppercase+shout combo a hierarchy could not express cleanly |
| Sharing | one converter instance serves two pipelines |
| Construction guards | null validator/writer rejected at run time |
| Step behavior | PDF header rejection surfaces through the pipeline |

Edge cases deliberately covered: any-format lenient validator via an
object literal (contracts are structural — implementations need not be
classes), shared collaborators across pipelines. Not tested: parallel
pipelines or async steps (later stages).

---

## 7. Design decisions and notes

- **Decision made:** pipeline composed of four interface-typed step
  collaborators injected at construction; pipeline delegates in fixed
  order with fail-fast semantics; parts are supplied from outside and
  may be shared (drawn as associations, not ownership diamonds).
- **Alternatives rejected:** Lesson 03 hierarchy (combinatorial fuse),
  god-converter with option flags, function-values for stateful steps —
  reasons in §4.
- **Local note:** [001-document-pipeline-design](./design-decisions/001-document-pipeline-design.md)
- **Design review in one breath:** responsibilities are single and
  describable per part; coupling runs pipeline → contracts only;
  low-level wiring lives at assembly time, which later stages formalize
  as the Composition Root.

---

## 8. Common mistakes / code smells

- **Inheritance by reflex.** Reaching for `extends` when the sentence is
  "has-a" — Lesson 03's hierarchy fused three independent choices into
  eight classes. Ask §2.1's questions first.
- **Pass-through delegation.** A wrapper that only forwards every call
  1:1 adds indirection without sequencing, guards, or value. Delegate
  *with a purpose* or do not wrap.
- **Leaky composition.** Public fields exposing the collaborators let
  callers swap parts mid-flight (`pipeline.converter = ...`) and break
  the whole's guarantees. Keep parts private; expose behavior.
- **Collaborators calling home.** Parts that call back into the whole
  create cycles and surprise coupling. Dependencies point one way.
- **Over-decomposition.** An interface per line of logic, assembled by
  fifty wires, is speculative generality. Compose at the seams where
  variation is real.
- **God coordinator.** A pipeline that grows its own logic (formats,
  flags, calculations) stops delegating and becomes the old god class.
  Its job is order + guards + assembly, nothing more.
- **Untested delegation.** If tests only check final output, a pipeline
  that secretly does the work itself passes. Recording fakes (§6) prove
  the messages actually flow.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. "A pipeline *is a* validator" — true or false? What is the honest
   sentence?
   <details><summary>Answer</summary>False. The pipeline *has a*
   validator (and a reader, converter, writer). Has-a ⇒ composition.</details>
2. In the sequence diagram, which object performs the actual PDF
   conversion? Why doesn't `DocumentPipeline`?
   <details><summary>Answer</summary>The supplied content converter
   does. The pipeline only delegates in order — conversion knowledge
   lives in the part, which is why parts can be swapped.</details>
3. Why did the Lesson 03 hierarchy fail this lesson's requirements,
   in one sentence?
   <details><summary>Answer</summary>The variations (validator,
   converter, writer) are independent axes, but a hierarchy fuses axes
   into classes — combinations multiply into subclasses.</details>
4. A collaborator needs to know its expected format (state). Why is an
   object better here than a bare function value?
   <details><summary>Answer</summary>Objects carry state with them
   (`FormatContentValidator` holds `expectedFormat`); a function would
   need closures or external maps to remember it. (Closures are fine
   later for stateless steps.)</details>
5. Small modification: output must become JSON. Composition answer in
   one sentence?
   <details><summary>Answer</summary>Add a `JsonOutputWriter implements
   OutputWriter` and pass it at assembly — pipeline, callers, and other
   parts unchanged.</details>

Then do the exercise:
[01-coffee-machine](./exercises/01-coffee-machine.md) — delegation in a
new domain. Its complete reference solution is always in
[`solutions/`](../../../solutions/00-oop-foundations/04-composition-and-delegation/01-coffee-machine/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
  — contracts collaborators are typed by
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  reading associations vs. composition diamonds
- [Glossary](../../../docs/glossary/glossary.md) — composition,
  dependency, cohesion, coupling (previews of Stage 1)
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [03-inheritance-and-polymorphism](../03-inheritance-and-polymorphism/README.md)
- Next stage/topic: [Stage 1 — Object-Oriented Thinking](../../01-object-oriented-design/01-object-oriented-thinking/README.md)

## Completion check

- [ ] I can explain the motivation (independent axes fuse hierarchies).
- [ ] I can build a composed object with constructor-injected parts.
- [ ] I can say when inheritance is still the honest choice.
- [ ] I ran the tests and can explain the delegation proofs.
- [ ] I reviewed the trade-offs, including pass-through delegation.
- [ ] I completed the exercise without copying the pipeline solution.
