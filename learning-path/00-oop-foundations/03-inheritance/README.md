# Lesson: Inheritance

Inheritance: extends, `super(...)`, protected members, inherited
behavior, abstract classes, overriding as extension, Is-A discipline.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

> Polymorphism (using subtypes through base references, runtime dispatch,
> safe narrowing) is the **next** lesson on purpose. This lesson is only
> about building the subtype relationship itself.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/03-inheritance/`
- **Prerequisites:** [Lesson 01](../01-classes-and-objects/README.md) and
  [Lesson 02 — Encapsulation and Abstraction](../02-encapsulation-and-abstraction/README.md).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)
- **Scenario notes used:** [`scenario-ideas.md`](./scenario-ideas.md)

**By the end of this lesson you should be able to:**

- declare a subclass with `extends` and explain what it inherits;
- run a base constructor correctly with `super(...)` (order, fixed arguments);
- use `protected` members as the subclass-facing surface;
- write an abstract class with abstract methods and concrete shared behavior;
- override a method to specialize inherited behavior;
- judge when "is-a" is honest enough to inherit — and when it is not.

---

## 1. Problem / motivation

A tool converts documents between formats. Every conversion shares most
of its workflow — validate, read metadata, convert, write output — and
only the conversion step truly differs per format.

The quick version duplicates that workflow per format:

```typescript
function pdfToText(content: string): string {
  // validate... metadata... convert... write...
}
function docxToPdf(content: string): string {
  // validate AGAIN... metadata AGAIN... convert... write...
}
// Fix validation once? Edit every function. Forget one? Silent bug.
```

The missing idea is a parent definition: **write the shared workflow
and shared state once in a base class; each format becomes a subclass
that inherits it and supplies only what differs.**

**Pause and predict:** if validation rules change tomorrow, how many
places must you edit in the duplicated version — and in the inherited
version?

---

## 2. Concept explanation

### 2.1 Inheritance: extending a definition

**Inheritance** lets a subclass (`PdfToTextConverter`) extend a base
class (`DocumentConverter`) and receive — *inherit* — its state and
behavior, then add or specialize its own. Subclass instances are
subtypes: a `PdfToTextConverter` **is a** `DocumentConverter`.

```typescript
class PdfToTextConverter extends DocumentConverter { /* ... */ }
```

The arrow in class diagrams (`-->` refined as `<|--`) *claims* an is-a
relationship. Inheritance is therefore a design promise, not a copying
mechanism: code reused this way is coupled to the base forever.

### 2.2 The constructor chain: `super(...)` first

In a derived class, `super(...)` calls the base constructor. Rules that
surprise beginners:

- `super(...)` must run before any use of `this` in the subclass
  constructor. Statements *before* `super()` are allowed only if they
  do not touch `this` — perfect for validating subclass arguments first.
- The base constructor runs the shared invariants once. Subclasses pass
  their fixed values (`super("PDF", "TXT")`), so callers never choose
  formats for a converter that cannot change them.
- If a subclass defines no constructor, the compiler generates one that
  forwards arguments — explicit is clearer while learning.

Construction therefore flows up (subclass → base guards) then down
(subclass finishes its own state). The constructor-chain diagram lives
in [`diagrams/03-super-constructor-chain.md`](./diagrams/03-super-constructor-chain.md).

### 2.3 Protected members: the subclass-facing surface

Visibility recap from Lesson 02, applied to families:

- `private` (+ `#` fields): the class itself only — subclasses cannot
  see it, exactly like outsiders.
- `public`: everyone.
- `protected`: the class **and its subclasses** — the middle surface
  designed for inheritance. Template steps you *want* subclasses to
  override or call live here (`validate`, `readMetadata`,
  `convertContent`, `writeOutput` in our lab).

`protected` is compile-time only in TypeScript (Lesson 02) — it is a
contract for programmers, not a run-time wall. Design it as a promise
you keep, not a lock you trust.

### 2.4 Abstract classes: what every subtype must provide

An **abstract class** cannot be instantiated (`new DocumentConverter()`
is a compile error) and may declare **abstract methods**: signatures
with no body. A subclass that does not implement every abstract method
cannot be instantiated either — the compiler enforces completeness.

Abstract classes shine when subtypes share *state and workflow*: here
the formats, the guards, and the four-step conversion skeleton. The
**template method** pattern of use: the base's concrete `convert()`
fixes the algorithm; subclasses fill the varying step. (The pattern
gets its name in Stage 5; the mechanism is this lesson's.)

### 2.5 Overriding: specializing inherited behavior

A subclass may replace a base method with its own implementation —
same name/signature, new behavior — marked `override` (our labs enable
`noImplicitOverride`, so a drifting signature is a compile error):

```typescript
protected override convertContent(content: string): string {
  // PDF-specific conversion; the base class has no idea how.
}
```

Hook methods (`readMetadata`, `writeOutput`) are concrete in the base
with useful defaults; subclasses *may* override them. Abstract methods
(`convertContent`) *must* be implemented. That must/may distinction is
the base class telling subtypes exactly where variation is expected.

### 2.6 Inherited behavior vs. new behavior

A healthy subclass is mostly inheritance plus a little specialization:

- **Inherits unchanged:** validation, step order, metadata, format state.
- **Overrides:** the one varying step (and hooks only when needed).
- **Adds:** nothing else in this lab — restraint is a design signal.

If a subclass overrides almost everything, it probably is not a subtype
of that base (§2.7). If it adds unrelated features, it probably wants
composition (Lesson 05) instead.

### 2.7 Limits of inheritance (preview, deepened next lessons)

- **Fragile base class:** change base behavior and every subclass feels
  it — including subclasses in other files you forgot existed.
- **One chain only:** a class extends one base. Independent variation
  axes (formats × writers × validators) cannot all be hierarchies —
  Lesson 05 composes instead.
- **False is-a:** inheriting merely to reuse methods ("a Stack is a
  List, so take its methods") breaks when the subtype cannot honor the
  base's contract. Reuse ≠ subtyping.
- **Deep hierarchies** make behavior hard to trace. One deliberate
  level (this lab) is a feature, not a limitation.

### 2.8 What inheritance does not solve here

- It does not by itself teach *using* subtypes through base references
  with runtime dispatch — that is Lesson 04 (Polymorphism), next.
- It does not design the variation points: choosing which step varies
  (only `convertContent`) is the real design work (§5).
- Real PDF/DOCX parsing is out of scope; in-memory sample content with
  fake headers isolates the hierarchy mechanics.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/document-converter/`](./examples/document-converter/README.md);
the scenario background is in [`scenario-ideas.md`](./scenario-ideas.md).

### Step A — The abstract base: shared state, guards, template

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
  // validate / readMetadata / writeOutput: concrete, overridable hooks
}
```

### Step B — Subclasses: fixed formats, one override each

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
```

`DocxToPdfConverter` mirrors it with `super("DOCX", "PDF")` and a header-
adding override. Neither subclass re-implements validation, metadata,
ordering, or format guards — that is inheritance doing its one job.

**Read the class diagram as:** "`DocumentConverter` is abstract: shared
formats (`+` public reads), a fixed template (`convert`), protected
steps (`#` here marks protected), one abstract step every subtype must
supply. Subclasses fix their formats in `super(...)` and override only
that step."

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
| Duplicated per-format functions (§1) | No hierarchy to learn; fine one-off | Skeleton copied; fixes must be repeated everywhere | Rejected: the §1 pain |
| **Chosen:** abstract base + template method | Shared workflow/guards once; subclasses supply only the varying step; formats fixed by construction | Subclasses coupled to base (fragile-base risk, bounded at one level) | Chosen for this lesson |
| Interface only (no base class) | No coupling to a hierarchy | Validation/order/metadata re-implemented per class (and forgotten) | Right when only a capability is shared — Lesson 04 compares contracts vs. classes for dispatch |
| Composition of step objects | Steps vary independently | More wiring; deferred to Lesson 05 where the requirement actually appears | Not yet: only one step varies today |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. Abstract `DocumentConverter`: protected constructor validating
   distinct non-blank formats; template `convert` running
   validate → readMetadata → convertContent → writeOutput and recording
   the step names.
2. Abstract `convertContent`; concrete hooks with sensible defaults.
3. `PdfToTextConverter` and `DocxToPdfConverter` fixing formats via
   `super(...)` and overriding only `convertContent`.

Build it in small steps:

1. **Base skeleton.** Abstract class + constructor guards + template
   with a placeholder abstract step. *Pause:* why `protected`
   constructor and `abstract` class?
2. **First subclass.** `super("PDF", "TXT")` + override. Predict the
   steps array before running.
3. **Second subclass.** Notice everything you did *not* rewrite.
4. **Hook override.** In a scratch subclass, override `writeOutput`.
   Watch the order stay fixed while behavior changes.
5. **Try to instantiate the base.** `new DocumentConverter(...)` —
   read the compiler error; that wall is the lesson in one message.

Final design: [`examples/document-converter/src/document-converter.ts`](./examples/document-converter/src/document-converter.ts)
(plus the two subclass files) with tests in
[`examples/document-converter/tests/document-converter.test.ts`](./examples/document-converter/tests/document-converter.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **6 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Inheritance idea | Test(s) |
|---|---|
| Inherited template | steps are exactly validate → readMetadata → convertContent → writeOutput |
| Overridable hooks | subclass `writeOutput` changes output; order unchanged |
| Inherited guards | wrong format and blank content rejected by the base before conversion |
| Subclass step validation | PDF header check throws from the override |
| Base constructor invariants | same source/target format rejected for every subclass |

Not in this lesson's tests (next lesson's territory): mixing subtypes
through base references and `instanceof` narrowing. Also try compiling
`new DocumentConverter("A", "B")` yourself — abstractness is a
compile-time fact, verified by `tsc`, not a runtime test.

---

## 7. Design decisions and notes

- **Decision made:** one-level abstract hierarchy; base owns formats,
  validation, and step order; subclasses fix formats via `super(...)`
  and override `convertContent` (hooks optional).
- **Alternatives rejected:** duplicated functions, interface-only (no
  shared skeleton to inherit), composition (premature — one axis varies).
- **Local note:** [001-document-converter-design](./design-decisions/001-document-converter-design.md)
- **Design review in one breath:** inheritance is honest here because
  every converter *is a* converter with the same workflow; coupling to
  the base is confined to protected steps, and the hierarchy stays one
  level deep on purpose.

---

## 8. Common mistakes / code smells

- **Inheriting to reuse a method.** "It has what I want" ≠ "it is-a".
  If the subtype must refuse base behavior, stop — compose instead.
- **Skipping `super()` discipline.** Touching `this` before `super()`,
  or forgetting `super()` entirely, is a compile error for a reason:
  base invariants must exist before subclass state builds on them.
- **Missing `override`.** With `noImplicitOverride` off, a signature
  drift silently creates a *new* method instead of overriding. Mark intent.
- **Fat abstract bases.** Piling unrelated features into the base
  taxes every subclass (fragile base). Keep the base to the truly
  shared skeleton.
- **Deep hierarchies.** Grandchild classes overriding grandparent
  hooks make behavior untraceable. One level, deliberately.
- **Re-implementing inherited steps.** Copying validation into each
  subclass defeats the point — inherit, then specialize only the delta.
- **Public everything.** Protected steps are the inheritance surface;
  making them public invites callers to skip the template entirely.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. In `new PdfToTextConverter()`, which constructor runs first, and
   what does `super("PDF", "TXT")` protect?
   <details><summary>Answer</summary>The base constructor runs (via
   `super`) before subclass state finishes. It protects the shared
   format invariants — non-blank and distinct — for every subtype.</details>
2. Why is `DocumentConverter` abstract instead of a normal class with a
   default `convertContent`?
   <details><summary>Answer</summary>There is no sensible default
   conversion, and a bare generic converter is useless. Abstract forces
   each subclass to supply its step and blocks direct instantiation.</details>
3. Which members are for subclasses, and which visibility expresses that?
   <details><summary>Answer</summary>The template steps (`validate`,
   `readMetadata`, `convertContent`, `writeOutput`) are `protected`:
   visible to the class family, hidden from outside callers.</details>
4. A subclass overrides `writeOutput` to append "!". What must *not*
   change, and what guarantees it?
   <details><summary>Answer</summary>The step order and validation must
   not change. The base's concrete `convert` template guarantees both —
   subclasses can only alter steps, not the skeleton.</details>
5. Small modification: a format needs different *validation* rules.
   Where does that live, and what warning bell rings?
   <details><summary>Answer</summary>Override the `validate` hook in
   that subclass. If many subclasses diverge on validation, the shared
   skeleton assumption is cracking — fragile-base territory; step
   composition (Lesson 05) approaches.</details>

Then do the exercise:
[01-appliances](./exercises/01-appliances.md) — inherit a base with
shared invariants, override only what differs. Its complete reference
solution is always in
[`solutions/`](../../../solutions/00-oop-foundations/03-inheritance/01-appliances/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)
  — inheritance, `super`, protected members, abstract classes
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  reading the hierarchy in §3
- [Glossary](../../../docs/glossary/glossary.md) — abstract class,
  invariant, subtype terms
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [02-encapsulation-and-abstraction](../02-encapsulation-and-abstraction/README.md)
- Next lesson: [04-polymorphism](../04-polymorphism/README.md) — using
  subtypes through base references: runtime dispatch

## Completion check

- [ ] I can explain the motivation (duplicated workflow per format).
- [ ] I can build an abstract base with `super(...)`, protected steps,
      and one-level subclasses in TypeScript.
- [ ] I can say when inheritance is the wrong tool (false is-a, fused axes).
- [ ] I ran the tests and the abstract-class compile check myself.
- [ ] I reviewed the trade-offs, including fragile-base risk.
- [ ] I completed the exercise without copying the converter solution.
