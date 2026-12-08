# Design Decision 001: Report Dependency Graph for Stage 2 Lesson 04

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 2 Lesson 04 must teach dependency design measurably: direct vs.
transitive dependencies, direction/cycles, stable-dependency aiming,
and dependency surface — with a runnable graph whose arrows can be
checked against test behavior. Report generation fits: source, format,
and delivery are textbook volatile edges around a stable workflow core.

## Decision

- `ReportService` depends only on three one-method contracts
  (`DataSource`, `ReportFormatter`, `ReportSender`), injected at
  construction with null guards and held `#private`;
- volatile implementations (`StaticRowsDataSource` with copy-in/out
  rows, plain-text formatter, recording log sender) depend inward on
  those contracts; the service references no concrete class, file,
  format, or network;
- sequencing is fail-fast in the core: blank title refused before any
  delegation; a throwing step stops all later steps;
- dependency surface is intentionally minimal (one method per
  contract) so fakes are object literals and radii stay contract-sized.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Direct concrete wiring (reader/sender constructed inside) | Service breaks per mechanism change; transitive parser/network surface hidden |
| Globals/service locator for collaborators | Hides arrows instead of loosening them; graph becomes fiction |
| Fat contracts mirroring implementations | Surface grows with mechanism; swaps break on unused members |

## Consequences

- **Gains:** mechanism swaps (source/format/channel) touch one class
  each; order/fail-fast provable with recording fakes; radii stop at
  contracts by construction.
- **Costs / limits:** wiring + contract design up front; a wrong
  contract shape is expensive to change later (stability cuts both ways);
  synchronous in-memory sources only in this lab.
- **Follow-ups:** Stage 3 formalizes DIP/SDP/ISP behind this graph;
  Stage 4 formalizes injection/assembly; Stage 10 maps contracts to
  real ports (DB, APIs, queues).

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/report-service/README.md](../examples/report-service/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
