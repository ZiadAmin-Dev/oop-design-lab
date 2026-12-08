# Design Decision 001: Registration SRP Split for Stage 3 Lesson 02

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 3 Lesson 02 (SRP, alone — SOLID split one principle per folder)
must teach single-responsibility as *one reason to change*: the actor
test, splitting by change reasons rather than steps, coordinator
discipline, and the confetti failure mode — runnable, with fail-fast
sequencing provable by recording fakes. User registration fits: policy,
hashing, storage, and announcing have genuinely distinct change actors.

## Decision

- `RegistrationValidator` owns sign-up policy alone (username/email/
  password rules, throw-before-anything);
- `PasswordHasher` contract + SHA-256 teaching implementation owns
  the algorithm alone (real KDFs swap behind the same method);
- `UserRepository` contract + in-memory default owns storage and
  duplicate-username rejection;
- `WelcomeNotifier` contract + recording default owns announcing;
- `RegistrationService` owns only sequencing (validate → hash →
  create → save → welcome), null-guards injected, storing/deciding
  nothing else;
- `User` stays a fact object (identity + hash), rules-free.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| God registration service | Four change actors fused; world-sized tests; wording/policy/storage edits collide |
| Split per validation step (username/email/password classes) | One actor (policy) shredded into confetti; cohesion destroyed |
| Rich User doing hashing/announcing | Cross-cutting infrastructure welded onto a domain fact object |

## Consequences

- **Gains:** each change type lands in one file; sequence/fail-fast are
  asserted with fakes; algorithm/storage/channel swaps are assembly-only.
- **Costs / limits:** five small classes + wiring up front; coordinator
  creep must be policed as workflows grow; teaching hasher is not
  credential-safe (documented in code and lesson).
- **Follow-ups:** OCP (next lesson) extends this seam logic to new
  variants; Stage 4 formalizes the assembly shown by hand here.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/user-registration/README.md](../examples/user-registration/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
