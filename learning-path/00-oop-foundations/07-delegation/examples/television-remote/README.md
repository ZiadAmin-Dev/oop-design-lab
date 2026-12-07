# Example: Television + Remote — Delegation

A small, self-contained lab for
[Lesson 07 — Delegation](../../README.md). The remote owns no TV state;
it forwards presses to the television, adding guards and returning
live results.

## Run it

From this folder (`examples/television-remote/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **14 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/television.ts` | The worker: power/channel/volume state + own guards |
| `src/remote-control.ts` | The delegator: injected TV, guarded presses, no duplicated state |
| `tests/television-remote.test.ts` | Worker guards, delegation results, fail-fast, live-state and independence proofs |

## What to notice, idea by idea

1. **Single source of truth** — channel/volume exist only in the TV;
   the remote reads/writes through delegation every press.
2. **Added value, named** — the on-guard with user-level wording and
   volume clamping are the remote's contribution; the work is the TV's.
3. **Fail-fast** — off-state presses are refused before delegation;
   TV state proves nothing was asked of it.
4. **Defense in depth** — the TV guards itself for direct callers;
   the remote guard is UX/policy, not the only lock.
5. **One-way messages** — the TV never calls back into the remote.

## Try this before reading the tests

Predict, then run:

1. Press channel-up twice with power off, then on — channels?
2. Set volume 77 directly on the TV, then remote volume-up — result?
3. Two remotes/TVs: press on one pair — the other pair notices?
4. Remove the remote's guard in a scratch copy — what error wording
   reaches the user instead, and from how deep?

## Honest limits of this lab

- One concrete `Television` class (no interface) — Lesson 06's contract
  typing returns in the exercise's fetcher design.
- No input sources, mute, or settings menus — each would be new
  delegated behavior, added by the same pattern.
