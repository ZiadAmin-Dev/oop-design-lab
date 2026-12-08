# Reference Solution: Media Players

Complete solution for the [Media Players exercise](../../../../learning-path/03-design-principles/05-solid-isp/exercises/01-media-players.md)
from [Stage 3, Lesson 05 — ISP](../../../../learning-path/03-design-principles/05-solid-isp/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **11 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/playable.ts` / `recordable.ts` / `streamable.ts` | One-method role contracts |
| `src/vinyl-player.ts` | `Playable` only — no record/stream members exist |
| `src/podcast-recorder.ts` | `Playable + Recordable` |
| `src/smart-speaker.ts` | `Playable + Streamable` |
| `src/playback-service.ts` / `recording-service.ts` | Single-role clients (validate, then delegate) |
| `src/validation.ts` | Shared track guard |
| `tests/media-players.test.ts` | Honesty-by-absence, per-role outputs, fail-fast service proofs |

## Alternatives rejected

- **Fat `MediaDevice`** — vinyl/podcast recorders forced into throwing
  stubs; playback clients coupled to recording/streaming surface.
- **Optional methods (`record?()`)** — capability checks leak to every
  caller; compile-time honesty lost.
- **Splitting by device internals** (motor/driver interfaces) — clients
  would depend on mechanisms instead of playback/recording jobs.

## Honest limits

Outputs are formatted strings (no audio); role contracts are
deliberately one-method for teaching — real roles bundle their natural
method families per Lesson §2.6.
