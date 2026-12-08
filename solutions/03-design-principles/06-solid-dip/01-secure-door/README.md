# Reference Solution: Secure Door

Complete solution for the [Secure Door exercise](../../../../learning-path/03-design-principles/06-solid-dip/exercises/01-secure-door.md)
from [Stage 3, Lesson 06 — DIP](../../../../learning-path/03-design-principles/06-solid-dip/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **10 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/lock-mechanism.ts` | Policy-owned contract + `KeyLockMechanism` + `BiometricLockMechanism` |
| `src/secure-door.ts` | Door policy: injected mechanism, open-only-on-success state |
| `tests/secure-door.test.ts` | Per-mechanism honesty, door-through-each swaps, recording-fake proof |

## Dependency graph

```text
SecureDoor ──▶ LockMechanism (contract, policy-owned)
KeyLockMechanism ──▶ LockMechanism
BiometricLockMechanism ──▶ LockMechanism
```

The door imports no concrete lock; mechanisms import the contract.
A new mechanism (card, face) arrives as a new implementation pointed
at the same contract — door code and its tests stay untouched
(proved with a literal fake mechanism).

## Alternatives rejected

- **Door constructs a keypad directly** — hardware edits reopen policy;
  biometric support needs door surgery.
- **Door checks credentials itself per mechanism kind** — policy absorbs
  detail rules and grows a kind-switch (two smells for one).
- **Mechanism-owned interface exported from hardware modules** — contract
  shaped by today's device; policy conforms to mechanism, inverted correctly.

## Honest limits

Credentials are teaching strings (no crypto/biometric matching);
door state mirrors mechanism success by sequencing (delegate, then
flip) — real systems add audit/timeout policies behind the same contract.
