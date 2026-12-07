# Example: Smart Home — Object Collaboration

A small, self-contained lab for
[Stage 1, Lesson 05 — Object Collaboration](../../README.md). One
conversation shape throughout: controller → room → lights, neighbour
to neighbour.

## Run it

From this folder (`examples/smart-home/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **10 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/smart-light.ts` | Leaf worker: own on/off + guarded brightness |
| `src/room.ts` | Middle owner: creates lights, delegates all-on/off to them |
| `src/house-controller.ts` | Coordinator: creates rooms, tells one room at a time |
| `tests/smart-home.test.ts` | Leaf guards, delegation counts, one-hop house flows, fail-fast lookup |

## What to notice, idea by idea

1. **No caller chains** — the public conversation is
   `house.turnOnRoomLights(name)`; lights are reached only by rooms.
2. **Middle objects absorb structure** — `turnOnAllLights` lives on
   `Room`, the legitimate holder of lights.
3. **Fail-fast at the boundary** — unknown room throws in the
   controller before any light is asked.
4. **Live counts through owners** — controller sums rooms, rooms
   count lights; no duplicated tallies to desync.

## Try this before reading the tests

Predict, then run:

1. Turn on Living Room (2 lights), then off — house count at each step?
2. Turn on a missing room — who throws, what state changes?
3. Try rewriting the house test using only controller messages —
   which lines would a chain version need that this design avoids?
4. Add a *floor* concept mentally: which public lines break?

## Honest limits of this lab

- Lights/rooms are in-memory domain objects; hardware protocols are
  collaborator implementations for later stages.
- `findLight` exists for genuine one-light collaborators — returning
  objects for collaboration is fine; chaining *through* them from
  outside is the lesson's target.
- No scenes/groups yet — the restructure test in §5 is the point.
