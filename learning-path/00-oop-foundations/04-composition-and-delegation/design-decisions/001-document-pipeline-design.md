# Design Decision 001: Document Pipeline Composition for Lesson 04

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none (complements Lesson 03's hierarchy decision)

## Context

Lesson 03 solved conversion with an abstract-class hierarchy. New
requirements vary along three independent axes — validation strictness,
content conversion per format, output style — and the hierarchy fuses
them into a subclass per combination (2×2×2 = 8 and growing). Lesson 04
must teach Has-A vs. Is-A, composition, delegation, and collaboration
with the same problem so the structural difference is visible.

## Decision

Rebuild the converter as composition:

- `DocumentPipeline` holds four collaborators supplied at construction
  (constructor injection, runtime null-guarded): a `DocumentValidator`,
  a `MetadataReader`, a `ContentConverter`, and an `OutputWriter`, each
  typed by a one-method interface;
- the pipeline contains no format knowledge: it delegates in fixed
  order (validate → readMetadata → convertContent → writeOutput),
  records step names, and fails fast — a throwing step ends the run;
- default parts (`FormatContentValidator`, `SimpleMetadataReader`,
  `IdentityOutputWriter`, PDF/DOCX content converters) implement the
  contracts independently and can be mixed across pipelines, including
  sharing instances;
- diagrams draw plain "delegates to" associations, not ownership
  diamonds, because parts are injected from outside and may be shared.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Extend the Lesson 03 hierarchy with combination subclasses | Axes are independent; subclasses multiply and fuse unrelated choices |
| God converter with option flags | Internal branches grow combinatorially; pieces untestable in isolation |
| Function values instead of step objects | Stateful steps (a validator remembering its format) want objects; functions remain an option for pure steps later |

## Consequences

- **Gains:** each axis varies alone; new variants are new one-method
  implementations; recording test doubles prove delegation, order, and
  fail-fast behavior; assembly is explicit and visible.
- **Costs / limits:** wiring boilerplate at construction; indirection
  when tracing a call; pipeline must resist growing its own logic
  (god-coordinator smell) to stay a pure delegator.
- **Follow-ups:** Stage 1 formalizes responsibilities/collaboration
  (GRASP Controller, Indirection); Stage 4 formalizes injection and the
  Composition Root; Stage 5 revisits step composition as Strategy/
  Chain patterns when variation points earn them.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/document-pipeline/README.md](../examples/document-pipeline/README.md)
- Previous lesson: [../../03-inheritance-and-polymorphism/README.md](../../03-inheritance-and-polymorphism/README.md)
