# Design Decision 001: Smart Home Collaboration Shape for Stage 1 Lesson 05

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 1 Lesson 05 must teach message passing as conversation design:
delegation between neighbours, the Law of Demeter in practical form,
and message chains (train wrecks) — runnable, with restructures
survivable provably by tests. A house→room→light hierarchy makes
one-hop vs. chained navigation concrete, and brightness/power guards
already exist in the Stage 0 toolkit (encapsulation) to reuse at leaves.

## Decision

- Conversations flow neighbour-to-neighbour only:
  caller → `HouseController.turnOnRoomLights(name)` → `Room.turnOnAllLights()`
  → each `SmartLight.turnOn()`;
- middle objects absorb repeated chains: `Room` owns all-lights
  operations over its held lights; the controller owns room lookup +
  telling, failing fast on unknown rooms before delegating;
- no caller-facing method returns a path to grandchildren for
  navigation (room/light finders exist for genuine collaborators);
- counts are computed through owners (controller sums rooms, rooms
  count lights) — no duplicated tallies.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Caller chains `getRoom().getLights()[i].turnOn()` | Couples every caller to three structural levels; reorganizations break all chains |
| God controller iterating bulbs itself | Chain moves into the controller; room structure still leaked upward |
| Expose live room/light lists for caller loops | Leak (Stage 0 Lesson 02) plus chain factory: structure published as API |

## Consequences

- **Gains:** internal restructuring (floors, scenes, groups) is
  contained behind `Room`; conversations are drawable and testable;
  each hop has a named owner and refusal site.
- **Costs / limits:** middle-object methods must be designed, not
  auto-generated getters; very short internal chains remain legitimate
  judgment calls (§2.5 of the lesson) and need review honesty.
- **Follow-ups:** Lesson 06 (Design for Change) names the variation
  points this structure anticipates; Stage 3's GRASP Indirection /
  Least Knowledge formalize Demeter pressure.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/smart-home/README.md](../examples/smart-home/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
