# Example: Notifications — Polymorphism

A small, self-contained lab for
[Lesson 04 — Polymorphism](../../README.md). Delivery is formatted
strings (no network) — the lesson is dispatch through one contract.

## Run it

From this folder (`examples/notifications/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **15 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/notification-channel.ts` | `NotificationChannel` contract + Email/Sms/Push implementations |
| `src/notifier.ts` | `Notifier`: holds contract-typed channels, broadcasts in order |
| `tests/notifications.test.ts` | Per-kind rules, dispatch order, open/closed fake, narrowing, construction guards |

## What to notice, idea by idea

1. **One call shape** — `send(recipient, message)` everywhere; behavior
   differs per actual object.
2. **Kind-agnostic caller** — `Notifier` contains no branch on kind,
   no `instanceof`, no string tags.
3. **Open/closed proof** — a carrier-pigeon object literal joins a
   broadcast with zero edits to `Notifier`.
4. **Fail-fast dispatch** — the first refusing channel stops the loop.
5. **Safe narrowing** — `instanceof` in one test; contrast it with an
   `as` assertion in a scratch file fed the wrong kind.

## Try this before reading the tests

Predict, then run:

1. Broadcast `"device-42"` through [Email, Sms, Push] — who refuses first?
2. Add a recording fake channel — what order do calls land in?
3. Mutate the caller's channel array after construction — broadcast changes?
4. Rewrite the loop with a type-switch — what breaks when pigeon arrives?

## Honest limits of this lab

- Recipients are shape-checked strings, not real delivery addresses.
- One broadcast = one recipient shape for all channels; per-channel
  recipients are a caller concern above this contract.
- No retries/async — Stage 10 territory.
