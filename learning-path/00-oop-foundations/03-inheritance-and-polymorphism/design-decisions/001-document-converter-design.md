# Design Decision 001: Document Converter Hierarchy for Lesson 03

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Lesson 03 must teach overriding, runtime dispatch, abstract classes vs.
interfaces, subtyping/upcasting, safe vs. unsafe downcasting, and
inheritance limitations — with one runnable example whose shared workflow
is real and whose varying step is obvious. The lesson's scenario notes
(`/scenario-ideas.md`) propose the document-conversion pipeline and warn
against assuming identical steps per format; the design must discover the
variation point before abstracting.

## Decision

Use an abstract `DocumentConverter` base class with a template method
`convert` (validate → readMetadata → convertContent → writeOutput):

- the base owns shared state (`sourceFormat`, `targetFormat`, guarded in
  its `protected` constructor) and the fixed step order;
- `convertContent` is abstract — every subclass must supply its format's
  conversion; `validate`, `readMetadata`, and `writeOutput` are concrete
  overridable hooks;
- `PdfToTextConverter` and `DocxToPdfConverter` override only
  `convertContent`, fixing formats via `super(...)`;
- data crossing the boundary (`SourceDocument`, `ConversionResult`) is
  expressed with interfaces, reserving the abstract class for genuinely
  shared state + workflow;
- polymorphic use goes through `DocumentConverter` references; subtype
  access, when truly needed, uses `instanceof` narrowing — never blind
  `as` assertions.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Central `if`-chain per format | Copies the skeleton per branch; new formats edit the center and risk existing ones |
| Interface-only converters | No shared validation/order/state — each implementation re-derives the workflow and can forget steps |
| Composition of step objects | Legitimate next step (Lesson 04) if steps vary independently; premature now — only one step varies |

## Consequences

- **Gains:** skeleton and validation written once; new formats are new
  subclasses (open for extension); dispatch and narrowing are directly
  testable; abstract-class vs. interface choice is demonstrated in one lab.
- **Costs / limits:** subclasses are coupled to the base (fragile-base
  risk, bounded by a one-level hierarchy); a single inheritance chain
  cannot layer a second independent variation; fake document bytes only.
- **Follow-ups:** Lesson 04 (composition and delegation) revisits this
  pipeline when steps vary independently; Stage 3 formalizes
  substitutability for overrides like these.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/document-converter/README.md](../examples/document-converter/README.md)
- Scenario notes: [../scenario-ideas.md](../scenario-ideas.md)
