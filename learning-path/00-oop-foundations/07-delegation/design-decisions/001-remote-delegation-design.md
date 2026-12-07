# Design Decision 001: Remote Delegation Design for Lesson 07

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Lessons 03–05 separated inheritance, polymorphism, and composition.
Lesson 07 (Delegation, alone) must teach forwarding *with added value*:
guards, sequencing, translation, result handling, fail-fast, and the
pass-through smell — with a runnable example where state ownership is
observable. A remote/television pair makes state duplication (the
classic delegation disease) immediately visible.

## Decision

- `Television` is the worker and single owner of power/channel/volume
  state, guarding itself for every caller (off-state refusals, whole
  volume 0–100, channel clamped 1–99);
- `RemoteControl` holds exactly one injected television (constructor
  null-guarded, `#private`, never exposed), owns no channel/volume
  state, and delegates every press;
- delegation adds named value: an on-guard with user-level wording
  *before* forwarding channel/volume presses, volume-step clamping at
  the edges, and returning the TV's live resulting state;
- messages flow one way (remote → TV); the TV never calls back.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Users drive the TV directly | TV-level rules/errors leak to every caller; no policy point for presses |
| Remote duplicates channel/volume state | Two sources of truth desync at the first direct TV change (proved in tests) |
| `SmartRemote extends Television` | False is-a (a remote is not a television); inherits a surface it should not present |

## Consequences

- **Gains:** one source of truth; refusals happen at the right layer
  with the right wording; fail-fast observable in tests; delegation
  chains (exercise) compose by contract.
- **Costs / limits:** one indirection hop to trace; guard logic must
  stay honest as TV rules evolve (remote guard mirrors worker state,
  never replaces it); concrete `Television` type (no interface) kept
  for beginner clarity — the exercise introduces contract-typed workers.
- **Follow-ups:** Stage 5 revisits delegation as named patterns
  (Proxy/Decorator territory) when the added value grows formal;
  Stage 1's collaboration lessons build on message-tracing here.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/television-remote/README.md](../examples/television-remote/README.md)
- Previous lesson: [../../06-composition/README.md](../../06-composition/README.md)
