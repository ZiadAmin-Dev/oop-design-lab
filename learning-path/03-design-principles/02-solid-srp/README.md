# Lesson: SRP — Single Responsibility Principle

SRP: one class, one reason to change — splitting by actor of change,
coordinator vs. expert, and the confetti trap.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

> This is SOLID lesson **S of 5**, in its own folder by design. OCP,
> LSP, ISP, and DIP each get their own lesson next — one principle,
> one deep example, no two-principles-in-one-folder mixing.

## Roadmap location

- **Stage:** 3 — Design Principles (GRASP & SOLID)
- **Topic folder:** `learning-path/03-design-principles/02-solid-srp/`
- **Prerequisites:** [Lesson 01 — GRASP](../01-grasp/README.md)
  (responsibility assignment questions) and Stage 1 Lesson 02
  (responsibilities and boundaries, previewed informally there).
- **Reference pages:**
  [SOLID quick reference](../../../reference/design-principles/solid.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- state SRP as “one reason to change” and *detect* violations by naming
  the actors who force changes;
- split a multi-reason class along know/do/refuse seams a coordinator can sequence;
- tell a healthy coordinator from a God Object wearing a service name;
- refuse both extremes: god classes *and* one-method confetti.

---

## 1. Problem / motivation

User registration, first version — one service, every job:

```typescript
export class RegistrationService {
  private users: { username: string; email: string; passwordHash: string }[] = [];

  register(username: string, email: string, password: string) {
    // 1. policy: username/email/password rules (inlined)...
    // 2. hashing: sha256 now, maybe bcrypt later (inlined)...
    // 3. storage: push onto an array field (inlined)...
    // 4. duplicate username check (inlined)...
    // 5. welcome message string + console.log (inlined)...
    // 6. return the record
  }
}
```

It works. Then the week arrives:

| Change | Who asks | Why it hurts here |
|---|---|---|
| Passwords need 12+ chars and a symbol | Security policy | Edit §1 block; hashing/storage tests must all re-run |
| Move hashing to bcrypt | Security/infra | The hash call is buried mid-method; storage tests break too |
| Welcome becomes email with a template | Marketing | Wording lives beside storage code |
| Users move to a database | Platform | Persistence is a field on the same class |

**One class, four unrelated change sources** — four actors (security,
infra, marketing, platform) all forcing edits to the same method.
Testing the password rule requires constructing storage and capturing
console output. That fusion *is* the SRP violation, measurable in
reasons to change, not in lines of code.

**Pause and predict:** “welcome email template changes” — in this
design, which tests must you re-run before deploying a wording tweak?

---

## 2. Concept explanation

### 2.1 SRP precisely: one reason to change

> **A class should have one reason to change** — one actor (or cohesive
> force) whose needs trigger its edits.

Operational test used throughout this curriculum:

1. List the class's change sources, one bullet per actor/force:
   *security policy*, *hash algorithm*, *storage medium*,
   *welcome wording*.
2. More than one bullet ⇒ SRP violation, however short the class.
3. One bullet ⇒ splitting further needs a *new* reason, not enthusiasm.

Note the unit is the **reason**, not the method or the line count:
a 300-line class answering to one actor can be healthier than a
40-line class answering to three.

### 2.2 Splitting by seams, not by steps

The split follows know/do/refuse responsibilities (Stage 1), not the
procedural step order:

| Former job | New owner | Reason to change it |
|---|---|---|
| Sign-up rules | `RegistrationValidator` | Registration policy |
| Password hashing | `PasswordHasher` | Hash algorithm |
| User storage + duplicates | `UserRepository` | Storage medium |
| Welcome announcement | `WelcomeNotifier` | Wording/channel |
| The workflow itself | `RegistrationService` | Registration sequence |

Step-order splitting (“one class per line of the method”) produces
confetti (§2.4); reason-driven splitting produces boundaries teams can
argue about productively.

### 2.3 The coordinator is not a god (when disciplined)

`RegistrationService` sequences experts and decides nothing else.
The discipline test: *remove the sequencing and the class should have
nothing left* — no rules, formats, storage, or algorithms of its own.
The moment it grows a password rule “just for this workflow”, it has
become the §1 god class with injections taped on. (Stage 1, Lesson 02
named this coordinator creep; SRP gives it its formal name here.)

### 2.4 The other extreme: confetti

SRP misapplied fragments classes per method until every conversation
crosses five objects to do one meaningful thing — high coupling in
disguise (Lesson 03's measure). Healthy granularity test: each class
still passes “describe it without *and*” **and** “name its one actor” —
at a size where its tests read as one story.

### 2.5 SRP vs. cohesion (precise relationship)

- **Cohesion** (Stage 1, Lesson 03): responsibilities *belong together*.
- **SRP**: a class changes for **one actor/reason**.

They usually point the same way — one actor's concerns cohere — but
they can disagree: two cohesive-but-separately-owned rules (tax law vs.
marketing wording) belong in different classes even though both are
“about checkout”. Use cohesion to judge grouping, SRP to judge change
blast radius; both checks, cheap at design time.

### 2.6 What SRP does not solve

- It does not pick the seams for you: reason-listing (§2.1) is the work.
- It does not forbid large classes: one reason, however large, is legal.
- It is not “one method per class” or “one responsibility per file” —
  those misreadings produce §2.4 confetti.
- Formal SRP conflicts (e.g. an actor needing a cross-cutting change)
  are resolved by naming the trade-off, not by dogma (§2.1's test is
  the arbiter).

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/user-registration/`](./examples/user-registration/README.md).

### Step A — Each expert owns one reason

```typescript
export class RegistrationValidator {
  public validate(username: string, email: string, password: string): void {
    if (username.trim().length < 3) {
      throw new Error("Username must be at least 3 characters long.");
    }
    const cleanEmail = email.trim();
    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      throw new Error("Email must look like name@domain.tld.");
    }
    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters long.");
    }
  }
}

export interface PasswordHasher {
  hash(password: string): string;
}

export class Sha256PasswordHasher implements PasswordHasher {
  // Teaching hasher (deterministic tests); real credential storage
  // uses a slow salted KDF — the algorithm is changeable alone
  // precisely because it lives behind this one method.
  public hash(password: string): string {
    return `sha256:${createHash("sha256").update(password).digest("hex")}`;
  }
}
```

### Step B — Storage and announcing behind contracts

```typescript
export interface UserRepository {
  save(user: User): void;
  findByUsername(username: string): User | undefined;
}

export interface WelcomeNotifier {
  welcome(user: User): void;
}
```

`InMemoryUserRepository` (duplicate rejection in `save`) and
`LogWelcomeNotifier` (copy-out message log) are the defaults here.

### Step C — The coordinator sequences; experts decide

```typescript
export class RegistrationService {
  #validator: RegistrationValidator;
  #hasher: PasswordHasher;
  #repository: UserRepository;
  #notifier: WelcomeNotifier;

  constructor(validator, hasher, repository, notifier) {
    // null guards for each expert
  }

  public register(username: string, email: string, password: string): User {
    this.#validator.validate(username, email, password);

    const passwordHash = this.#hasher.hash(password);
    const user = new User(username, email, passwordHash);

    this.#repository.save(user);
    this.#notifier.welcome(user);

    return user;
  }
}
```

Fail-fast is structural: invalid input stops at the validator
(recording-fake tests assert the empty downstream logs); a duplicate
save stops before the welcome. The flow is drawn in
[`diagrams/02-register-sequence.md`](./diagrams/02-register-sequence.md);
the reason map in
[`diagrams/03-reasons-to-change.md`](./diagrams/03-reasons-to-change.md).

**Read the class diagram as:** "five boxes, five sentences, five change
actors. The service's arrows point only at contracts/experts; remove
its sequencing and nothing remains — the coordinator test (§2.3)."

```mermaid
classDiagram
    class RegistrationService {
        -validator
        -hasher
        -repository
        -notifier
        +register(username, email, password) User
    }
    class RegistrationValidator {
        +validate(username, email, password) void
    }
    class PasswordHasher {
        <<interface>>
        +hash(password) String
    }
    class Sha256PasswordHasher {
        +hash(password) String
    }
    class UserRepository {
        <<interface>>
        +save(user) void
        +findByUsername(name) User
    }
    class InMemoryUserRepository {
        +save(user) void
    }
    class WelcomeNotifier {
        <<interface>>
        +welcome(user) void
    }
    class User {
        -username
        -email
        -passwordHash
    }
    RegistrationService --> RegistrationValidator : validates via
    RegistrationService --> PasswordHasher : hashes via
    RegistrationService --> UserRepository : saves via
    RegistrationService --> WelcomeNotifier : announces via
    PasswordHasher <|.. Sha256PasswordHasher
    UserRepository <|.. InMemoryUserRepository
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| God registration service (§1) | Fastest first version | Four reasons fused; world-sized tests; every change risks all | Rejected: the SRP disease |
| **Chosen:** experts + sequencing coordinator | Each change lands in one class; fakes prove order/fail-fast | Wiring up front; a contract per expert | Chosen — each expert has a distinct change actor |
| Split per internal step (validateName, validateEmail, hashAndSave…) | Maximal isolation theater | Confetti: one actor's policy shredded across classes; cohesion destroyed | Rejected (§2.4) |
| Rules in `User` entity (rich model does validation/hashing) | Rules beside user data | Hashing/announcing are not user concerns; entity becomes god-by-another-name | Rejected for cross-cutting experts; entity keeps identity facts |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `User(username, email, passwordHash)` — trimmed, non-blank facts.
2. `RegistrationValidator.validate(...)` — username ≥ 3 trimmed chars,
   email contains `@` and `.`, password ≥ 8 chars.
3. `PasswordHasher` + `Sha256PasswordHasher` (prefixed hex digest).
4. `UserRepository` + in-memory default (duplicate usernames rejected,
   case-insensitive find).
5. `WelcomeNotifier` + log default (copy-out messages).
6. `RegistrationService` — null-guarded injection of all four;
   `register` sequencing validate → hash → create → save → welcome.

Build it in small steps:

1. **Reason list first.** Write §1's four actors → four owners table
   before coding. *Pause:* which actor would object if the welcome
   moved into the validator?
2. **Validator + hasher.** Each tested alone (rules; determinism).
3. **Repository + notifier.** Duplicates/copy-outs tested alone.
4. **Coordinator.** Sequence only; recording fakes assert order and
   the empty downstream logs on validation failure.
5. **Creep audit.** Re-read the service: delete any line that is not
   sequencing — where did it belong?

Final design: [`examples/user-registration/src/registration-service.ts`](./examples/user-registration/src/registration-service.ts)
(plus `user.ts`, `registration-validator.ts`, `password-hasher.ts`,
`user-repository.ts`, `welcome-notifier.ts`) with tests in
[`examples/user-registration/tests/user-registration.test.ts`](./examples/user-registration/tests/user-registration.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **11 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| SRP boundary | Test(s) |
|---|---|
| Policy alone | username/email/password rules, each refused with state untouched downstream |
| Algorithm alone | deterministic prefixed digest, distinct inputs differ |
| Storage alone | save/find case-insensitive, duplicates rejected, size tracking |
| Announcing alone | log records welcomes, copy-out isolation |
| Coordinator sequencing | recording fakes prove validate→hash→save→welcome order and arguments |
| Fail-fast | validation failure: downstream logs empty; duplicate save: no welcome sent |
| Construction guards | null validator (and peers by construction pattern) rejected |

Edge cases deliberately covered: minimal-length boundaries (3-char
username, 8-char password), malformed emails missing `@` or `.`.
Not tested: real credential KDFs (the contract is the lesson; the
algorithm is deliberately swappable), persistence.

---

## 7. Design decisions and notes

- **Decision made:** split registration by change actor — policy,
  algorithm, storage, announcing — coordinated by a sequencing-only
  service; `User` keeps identity facts only.
- **Alternatives rejected:** god service, per-step confetti, entity-
  owns-everything — reasons in §4.
- **Local note:** [001-registration-srp-split](./design-decisions/001-registration-srp-split.md)
- **Design review in one breath:** name the actor behind your next
  change request. If one class has two actors queued, SRP wants a
  seam there — if a seam has no actor, it wants deleting.

---

## 8. Common mistakes / code smells

- **Counting lines instead of reasons.** A long single-reason class is
  legal; a short three-reason class is the violation (§2.1).
- **One-method classes.** Splitting until every class is trivial —
  coordination cost and confetti replace the original fusion problem.
- **Coordinator creep.** The service absorbing a rule “just this once”
  until sequencing is the smallest part of it (§2.3 test applies).
- **Step-shaped splitting.** Classes named after method steps
  (`SaveUserStep`) instead of change reasons — order changes then
  reshuffle the whole chain.
- **Junk-drawer experts.** `RegistrationHelper` collecting validation
  *and* hashing *and* emailing — one class, quietly three reasons.
- **God by re-export.** A facade re-fusing all experts behind one
  mega-method that re-implements their rules “for convenience”.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. List the register god class's four reasons to change, with actors.
   <details><summary>Answer</summary>Security policy (password/username
   rules), hash algorithm (security/infra), storage medium (platform),
   welcome wording/channel (marketing) — four actors, one class.</details>
2. Why is `RegistrationService` not itself an SRP violation?
   <details><summary>Answer</summary>Its sole reason to change is the
   registration *workflow*. Remove sequencing and nothing remains —
   no rules, formats, or storage of its own.</details>
3. Password policy tightens to 12+ chars with a symbol. Files edited
   in the split design?
   <details><summary>Answer</summary>One: `RegistrationValidator`.
   Hashing, storage, notifier, service — untouched, their tests green.</details>
4. A teammate splits `validateUsername`, `validateEmail` into two
   classes “for SRP”. Verdict?
   <details><summary>Answer</summary>Confetti: one actor (registration
   policy) now has two homes. SRP groups by reason; cohesion keeps
   the policy together (§2.4–2.5).</details>
5. Small modification: welcome becomes a *scheduled* digest (not at
   registration). Which boundary absorbs it, and what happens to the
   service's welcome call?
   <details><summary>Answer</summary>A scheduling/digest collaborator
   behind the notifier contract (or a new announcer) — the service's
   sequence changes (welcome step removed/deferred), experts stay.</details>

Then do the exercise:
[01-greenhouse-watering](./exercises/01-greenhouse-watering.md) — split
a watering god class by reasons to change. Its complete reference
solution is always in
[`solutions/`](../../../solutions/03-design-principles/02-solid-srp/01-greenhouse-watering/README.md).

---

## 10. Further reading and references

- [SOLID quick reference](../../../reference/design-principles/solid.md)
  — SRP beside its four siblings (each now its own lesson)
- [GRASP](../../../reference/design-principles/grasp.md) — Controller /
  Information Expert previews formalized in Lesson 01
- [Glossary](../../../docs/glossary/glossary.md) — SRP row with link here
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [01-grasp](../01-grasp/README.md)
- Next lesson: [03-solid-ocp](../03-solid-ocp/README.md) — extending
  without editing, the SRP sibling in its own folder

## Completion check

- [ ] I can list a class's change actors before reading its code.
- [ ] I can split by reasons to change — and refuse confetti splits.
- [ ] I can tell a coordinator from a god by the removal test.
- [ ] I ran the tests and can explain fail-fast sequence proofs.
- [ ] I reviewed coordinator-creep/junk-drawer smells.
- [ ] I completed the exercise without copying the registration solution.
