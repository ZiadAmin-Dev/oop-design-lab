# Design Decision 001: Document Converter Hierarchy for Lesson 04 (Inheritance)

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Lesson 04 (Inheritance, alone) must teach `extends`, the `super(...)`
constructor chain, protected members, abstract classes/methods,
overriding, and honest Is-A discipline — with one runnable example whose
shared workflow is real and whose varying step is obvious. The lesson's
scenario notes (`scenario-ideas.md`) propose the document-conversion
pipeline; the design discovers the single variation point (content
conversion) before abstracting anything else. Runtime dispatch through
base references is reserved for Lesson 05 (Polymorphism).

## Decision

Use a one-level abstract hierarchy:

- `DocumentConverter` is abstract with a `protected` constructor that
  validates distinct, non-blank formats once for all subtypes;
- its concrete template method `convert` fixes the step order
  (validate → readMetadata → convertContent → writeOutput) and records
  steps; `validate`/`readMetadata`/`writeOutput` are protected hooks
  with defaults;
- `convertContent` is abstract — every subclass must implement it;
- `PdfToTextConverter` / `DocxToPdfConverter` fix formats via
  `super(...)` and override only `convertContent` (marked `override`;
  `noImplicitOverride` is on);
- `SourceDocument`/`ConversionResult` crossing the boundary are
  interfaces (data shapes), reserving the abstract class for genuinely
  shared state + workflow.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Duplicated per-format functions | Shared skeleton copied per format; fixes must be repeated everywhere |
| Interface-only converters | No shared validation/order/state — each implementation re-derives the workflow |
| Composition of step objects | Legitimate later (Lesson 06) when steps vary independently; premature — only one step varies today |

## Consequences

- **Gains:** skeleton and guards written once; formats fixed by
  construction; forced completeness via abstract methods; the
  must-override vs. may-override distinction is explicit.
- **Costs / limits:** subclasses coupled to the base (fragile-base risk,
  bounded by one level); single inheritance chain cannot layer a second
  independent variation.
- **Follow-ups:** Lesson 05 uses these subtypes through base references
  (dispatch, narrowing); Lesson 06 revisits the pipeline under
  composition when axes multiply.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/document-converter/README.md](../examples/document-converter/README.md)
- Scenario notes: [../scenario-ideas.md](../scenario-ideas.md)
