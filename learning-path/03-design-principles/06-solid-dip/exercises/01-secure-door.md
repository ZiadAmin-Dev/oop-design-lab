# Exercise: Secure Door

Apply Stage 3 Lesson 06 (DIP) in a new domain. A complete reference
solution is always provided under
[`solutions/`](../../../../solutions/03-design-principles/06-solid-dip/01-secure-door/README.md)
— compare your dependency graph and tests against it.

## Roadmap location

- **Stage / topic:** 3 — Design Principles / 06 DIP (Dependency Inversion)
- **Prerequisites:** [Lesson 06 — DIP](../README.md)
- **Reference pages:**
  [SOLID](../../../../reference/design-principles/solid.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — policy trapped by hardware

A secure door knows one policy: *locked until a valid credential
unlocks it; lockable again on demand.* First version constructs a
specific keypad lock inside the door class — biometric readers cannot
be added without editing the door, and door tests need real keypad
objects. The door's policy is stable; the locks are details.

## Requirements

Invert the dependency (plus tests):

- `LockMechanism` contract owned by the door policy side:
  `unlock(credential)` / `lock()` / `isUnlocked()`;
- `KeyLockMechanism(expectedCode)`: exact-code authentication,
  blank expected codes rejected; wrong codes throw, stay locked;
- `BiometricLockMechanism(authorizedFingerId)`: finger-id
  authentication with the same honest refusal shape;
- `SecureDoor(mechanism)`: null-guarded injection, starts locked;
  `unlockWith(credential)` delegates and opens only on success;
  `lockDoor()` delegates and re-locks; `isLocked` read-only view.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- The door must not import or construct any concrete mechanism.
- Mechanism state (`isUnlocked`) and door state must never diverge
  through the door's API (failed unlock ⇒ still locked, provably).

## Your tasks

1. Draw before/after arrows (concrete-wired vs. inverted).
2. Contract first — in the door's file or a policy-owned module.
3. Both mechanisms with their own guards; door over each in turn.
4. Recording-fake mechanism test: exact delegation sequence.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Key and biometric mechanisms both drive the door unmodified.
- [ ] Wrong credentials throw and leave the door locked (asserted).
- [ ] Locking after unlocking re-engages both door and mechanism.
- [ ] Fake mechanism proves delegation arguments/order.
- [ ] Null mechanism rejected at construction.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — contract lives with policy</summary>

Declare `LockMechanism` beside `SecureDoor` (or a policy-owned
module) — mechanisms import it, never the other way around.
</details>

<details>
<summary>Hint 2 — open only on success</summary>

Delegate first, flip door state second: `const r = mechanism.unlock(c); this.#isLocked = false;`
A throw therefore cannot leave the door half-open.
</details>

<details>
<summary>Hint 3 — mechanisms refuse honestly</summary>

Each mechanism throws on wrong credential and *stays locked* —
refusal is part of the contract, not a door-side check.
</details>

<details>
<summary>Hint 4 — fakes prove inversion</summary>

A literal mechanism recording `unlock:<credential>` calls proves
the door depends on the promise, not on key/biometric classes.
</details>

## Suggested tests

- Behavior to prove: unlock/lock cycles per mechanism; refusal paths.
- Edge cases: blank expected code/finger id, wrong credentials,
  unlock-when-unlocked behavior (define it in your contract), nulls.

## Reflection

- Draw your arrows: any door→concrete arrow left? Justify or invert it.
- What detail would a real keypad SDK drag in transitively — and why
  does your contract keep it out of the door's radius?
- When would *not* inverting be the honest call here (§2.6)?

## Reference solution

Always provided: [Secure Door reference solution](../../../../solutions/03-design-principles/06-solid-dip/01-secure-door/README.md)
— `solutions/03-design-principles/06-solid-dip/01-secure-door/`
with its own `package.json`, `src/lock-mechanism.ts`,
`src/secure-door.ts`, and `tests/secure-door.test.ts`
(10 tests passing, typecheck clean).
