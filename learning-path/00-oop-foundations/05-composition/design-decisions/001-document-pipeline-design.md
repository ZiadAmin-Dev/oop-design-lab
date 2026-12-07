# Design Decision 001: Document Pipeline Composition for Lesson 05

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none (complements Lesson 03's hierarchy decision)

## Context

Lesson 03 solved conversion with an abstract-class hierarchy — correct
while only the conversion step varied. Requirements now vary along
three independent axes (validation strictness, content conversion,
output style), and the hierarchy fuses them into a subclass per
combination. Lesson 05 (Composition, alone) must teach Has-A vs. Is-A,
constructor-injected collaborators, independent variation, and honest
ownership diagrams — with the same problem as Lesson 03 so the
structural difference is visible. Delegation depth is Lesson 06.

## Decision

Rebuild the converter as composition:

- `DocumentPipeline` holds four collaborators supplied at construction
  (constructor injection, runtime null-guarded): `DocumentValidator`,
  `MetadataReader`, `ContentConverter`, `OutputWriter` interfaces;
- the pipeline contains no format knowledge: fixed step order, step
  recording, fail-fast, result assembly — its own logic ends there;
- default parts implement one contract each and combine freely,
  including shared instances across pipelines;
- diagrams draw plain "has-a" associations, not ownership diamonds,
  because parts are injected externally and may be shared.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Extend the Lesson 03 hierarchy with combination subclasses | Axes are independent; subclasses multiply and fuse unrelated choices |
| God converter with option flags | Internal branches grow combinatorially; pieces untestable in isolation |
| Function values instead of step objects | Stateful steps (a validator remembering its format) want objects; functions remain an option for pure steps later |

## Consequences

- **Gains:** each axis varies alone; parts reused/shared/faked freely;
  assembly explicit; ownership stated honestly in diagrams.
- **Costs / limits:** wiring boilerplate at construction; indirection
  when tracing calls; the coordinator must resist growing its own
  logic (god-coordinator smell).
- **Follow-ups:** Lesson 06 studies how the whole *uses* its parts
  (delegation with added value); Stage 4 formalizes injection and the
  Composition Root; Stage 5 revisits parts as Strategy/Chain patterns
  when variation points earn them.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/document-pipeline/README.md](../examples/document-pipeline/README.md)
- Previous lesson: [../../04-polymorphism/README.md](../../04-polymorphism/README.md)
