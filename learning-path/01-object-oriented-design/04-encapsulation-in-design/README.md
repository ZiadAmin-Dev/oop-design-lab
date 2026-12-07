# Lesson: Encapsulation in Design

Encapsulation in design: business rules and invariants living with their
state, public state and its traps, getters/setters honestly judged,
and Tell Don't Ask.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 1 — Object-Oriented Design Fundamentals
- **Topic folder:** `learning-path/01-object-oriented-design/04-encapsulation-in-design/`
- **Prerequisites:** [Stage 0 Lesson 02 — Encapsulation](../../00-oop-foundations/02-encapsulation/README.md)
  (mechanics: hidden state, copies, guards) and
  [Stage 1 Lesson 03 — Cohesion and Coupling](../03-cohesion-and-coupling/README.md).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- place a business rule inside the object whose state it governs — and
  defend that placement by naming the rule's change reason;
- recognize anemic models (public fields + external rule logic) and
  rich models (behavior with state), and choose deliberately;
- judge getters/setters: inspection views good, invariant-bypassing
  setters bad;
- apply Tell Don't Ask: tell objects to do work, ask only for
  information you genuinely display or return;
- spot Ask-style code that steals decisions from objects.

---

## 1. Problem / motivation

Gym memberships, first version — a public data record plus a desk
service that polices it:

```typescript
interface MembershipData {
  memberName: string;
  status: "active" | "frozen" | "cancelled";
  freezeDaysUsed: number;
  planMaxFreezeDays: number;
  monthlyFee: number;
}

function freezeMembership(m: MembershipData, days: number): void {
  // The RULES live here, in the service — and must be remembered
  // by every other caller (app, admin tool, nightly job...).
  if (m.status !== "active") throw new Error("not active");
  if (m.freezeDaysUsed + days > m.planMaxFreezeDays) throw new Error("limit");
  m.freezeDaysUsed += days;
  m.status = "frozen";
}

function canEnter(m: MembershipData): boolean {
  return m.status === "active"; // decision logic, duplicated per caller
}
```

It works today. Watch it rot:

1. **Rules scatter.** The freeze limit, the terminal-cancel rule, the
   charge-by-status rule — each must be re-implemented (or imported
   and remembered) wherever memberships are touched. One caller sets
   `m.status = "frozen"` directly, skipping the day accounting.
2. **The record cannot refuse anything.** `MembershipData` happily
   holds `status: "banana"`-adjacent states the moment someone forgets
   a check — invalid objects exist by construction.
3. **Asking leaks decisions.** Every caller asks for status/days/fee
   and decides itself; change the freeze policy and you hunt callers.

Stage 0 Lesson 02 gave the *mechanics* (hidden fields, copies, guards).
This lesson is the *design judgment*: **business rules belong inside
the object whose state they govern, and collaborators tell it what to
do instead of asking and deciding.**

**Pause and predict:** the gym changes its freeze policy to
“max 60 days, cumulative”. In the DTO design, how many places change?
In a behavior-owning `Membership`, how many?

---

## 2. Concept explanation

### 2.1 Business rules live with their state

A **business rule** is a domain policy: “cumulative freezes ≤ plan
limit”, “cancelled is terminal”, “frozen members pay nothing”. Each
rule reads and writes specific state, so the design question is always:

> *Whose state does this rule govern? That object owns the rule.*

`Membership` owns status + freeze days + plan, therefore `Membership`
owns freeze limits, entry decisions, and charge-by-status. The rule
change then has exactly one home — the same cohesion test as Lesson 03,
applied to rules instead of methods.

### 2.2 Anemic vs. rich models

- **Anemic model:** objects are data bags (public fields); all behavior
  lives in services operating on them. Easy to start, rules scatter
  and duplicate, invalid states are representable.
- **Rich model:** objects own state *and* the behavior/rules over it;
  services coordinate instead of deciding. Slightly more design up
  front; rules have one home and invalid states become unrepresentable.

Neither is universally right. DTOs at system boundaries (HTTP
request/response, database rows) are legitimately anemic — they are
*transport*, not domain. The smell is anemic **domain** objects whose
rules then live in every service that touches them. (DDD building
blocks, Stage 6, formalize rich vs. anemic.)

### 2.3 Getters and setters, judged honestly

- **Getters for inspection** (`status`, `freezeDaysUsed`, `subtotal`):
  legitimate. Callers may *look* — displays, reports, tests.
- **Computed getters** (`monthlyCharge()`, `total`): better still —
  derived answers with the derivation owned by the expert.
- **Setters for domain state** (`setStatus("frozen")`): bypass every
  rule (day limits, terminal states, accounting) — a public field with
  extra ceremony. If a setter cannot be refused, it is not protecting
  anything.
- **The test for any accessor:** *can calling it create an invalid
  object?* If yes, remove it and offer guarded behavior instead.

### 2.4 Tell, Don't Ask

**Tell**: send the object a message to perform work —
`membership.enterGym()`, `membership.freeze(10)`. The object applies
its rules and returns a result (or throws its refusal).

**Ask** (the anti-pattern form): pull out state, decide outside, then
poke the object —

```typescript
// ASK: the desk decides, membership is a witness.
if (m.status === "active" && m.freezeDaysUsed + days <= m.plan.maxFreezeDaysPerYear) {
  m.status = "frozen"; // (and update days... somewhere)
}
```

Asking is not forbidden for *display* (`frontDesk` showing a status
line legitimately reads it). It becomes a smell when the asker uses
the answer to make the object's own decision — that decision then
exists in every asker, with the object's rules as optional folklore.

### 2.5 Invariants are design, not validation garnish

Stage 0 guarded construction (`RangeError` on bad input). Design-level
encapsulation adds *lifecycle* invariants maintained by behavior:

- cumulative freeze days never exceed the plan limit (checked in
  `freeze`, the only writer);
- `cancelled` is terminal (every mutator refuses from it);
- charges follow status (computed, never stored/assigned).

Each invariant names its owner and its only door. Test them as
*refusals from the object*, not as caller discipline (§6).

### 2.6 Preview: Law of Demeter (next lesson)

Tell Don't Ask has a neighbor arriving in Lesson 05 (Object
Collaboration): **don't reach through chains** — `desk.getMembership(name).getPlan().setMaxFreezeDays(...)`
makes the desk depend on membership internals it should never name.
This lesson plants the seed (ask → tell reduces reaching); the next
lesson draws the boundary formally.

### 2.7 What encapsulation-in-design does not solve

- It does not decide *which* rules belong to the domain vs. the
  application — authorization and workflow policy can legitimately
  live in services (Lesson 02's coordinator); domain invariants cannot.
- Rich models cost design time. Pure CRUD transport records stay anemic
  on purpose at boundaries (§2.2).
- Hiding state behind methods that merely mirror fields
  (getter/setter *behavior*) changes nothing — judged by §2.3's test.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/gym-membership/`](./examples/gym-membership/README.md).

### Step A — The plan: facts, validated once

```typescript
export class MembershipPlan {
  #name: string;
  #monthlyFee: number;
  #maxFreezeDaysPerYear: number;

  constructor(name: string, monthlyFee: number, maxFreezeDaysPerYear: number) {
    // non-blank name; fee finite >= 0; limit positive whole
  }
  // read-only getters only — no setters, no behavior beyond facts
}
```

### Step B — The membership: rules beside state

```typescript
export class Membership {
  #memberName: string;
  #plan: MembershipPlan;
  #status: MembershipStatus = "active";
  #freezeDaysUsed = 0;

  public freeze(days: number): void {
    this.#requireStatus("active", "freeze");

    if (!Number.isInteger(days) || days <= 0) {
      throw new RangeError("Freeze days must be a positive whole number.");
    }

    if (this.#freezeDaysUsed + days > this.#plan.maxFreezeDaysPerYear) {
      throw new Error(
        `Freezing ${days} days would exceed the plan limit of ${this.#plan.maxFreezeDaysPerYear} days per year.`,
      );
    }

    this.#freezeDaysUsed += days;
    this.#status = "frozen";
  }

  /** Tells the membership to admit the member — it decides itself. */
  public enterGym(): string {
    if (this.#status !== "active") {
      throw new Error(
        `Membership for "${this.#memberName}" is ${this.#status}; entry denied.`,
      );
    }
    return `Welcome, ${this.#memberName}!`;
  }

  public monthlyCharge(): number {
    return this.#status === "active" ? this.#plan.monthlyFee : 0;
  }
}
```

`unfreeze` and terminal `cancel` follow the same guarded shape. Note
what *cannot* be expressed from outside: setting status directly,
resetting freeze days, charging a frozen member.

### Step C — The desk tells; it never decides

```typescript
export class FrontDesk {
  #memberships: Membership[] = [];

  public checkIn(memberName: string): string {
    return this.#find(memberName).enterGym(); // tell, don't ask
  }

  public freeze(memberName: string, days: number): void {
    this.#find(memberName).freeze(days);      // rules stay in Membership
  }
}
```

**Read the class diagram as:** "`MembershipPlan` is facts;
`Membership` is rules-with-state; `FrontDesk` is registry +
forwarding. Decisions arrow *into* the membership, never around it."
The telling flow and lifecycle are drawn in
[`diagrams/`](./diagrams/README.md).

```mermaid
classDiagram
    class MembershipPlan {
        -name
        -monthlyFee
        -maxFreezeDaysPerYear
        +name String
        +monthlyFee number
        +maxFreezeDaysPerYear int
    }
    class Membership {
        -memberName
        -plan
        -status
        -freezeDaysUsed
        +freeze(days) void
        +unfreeze() void
        +cancel() void
        +enterGym() String
        +monthlyCharge() number
    }
    class FrontDesk {
        -memberships
        +register(name, plan) Membership
        +checkIn(name) String
        +freeze(name, days) void
        +cancel(name) void
    }
    FrontDesk --> Membership : finds and tells
    Membership --> MembershipPlan : holds its facts
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Anemic DTO + policing service (§1) | Fast first draft; service reads like a script | Rules scatter to every caller; invalid states representable; policy changes hunt callers | Rejected for domain objects (fine for boundary transport, §2.2) |
| **Chosen:** rich `Membership` + telling desk | Rules have one home; refusals from the owner; desk stays a thin coordinator | Domain design up front; services become forwarders (alarming only until you see §2.4) | Chosen for this lesson |
| Getter/setter bean model | Familiar tooling patterns | Setters bypass invariants (§2.3 test fails); state reachable in pieces | Rejected for domain state |
| Rules in a separate `MembershipPolicy` object consulted by all | Policy isolated and swappable | Membership still exposes the state policy needs; two homes per rule; policy alone cannot refuse atomically | Legitimate later (Stage 3/5) — here the rule *is* the membership's lifecycle |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `MembershipPlan(name, monthlyFee, maxFreezeDaysPerYear)` — validated facts, read-only.
2. `Membership(memberName, plan)` starting `active`:
   `freeze(days)` (active-only, whole `> 0`, cumulative ≤ plan limit),
   `unfreeze()` (frozen-only), `cancel()` (terminal),
   `enterGym()` (active-only, returns welcome), `monthlyCharge()`
   (fee iff active, else 0).
3. `FrontDesk`: register (Creator, duplicate-name rejection),
   `checkIn`/`freeze`/`cancel` by telling the found membership;
   unknown names throw before anyone is told anything.

Build it in small steps:

1. **Plan facts.** Validation only; predict each refusal.
2. **Lifecycle guards.** `freeze` incl. cumulative-limit accounting.
   *Pause:* freeze 25, unfreeze, freeze 6 more on a 30-day plan —
   allowed or refused, and where is that decided?
3. **Terminal cancel.** Prove every later operation refuses.
4. **Charge by status.** Active/frozen/cancelled amounts.
5. **Desk by telling.** Write `checkIn` without reading `status`
   anywhere in the desk. If you needed status, the membership's
   interface is missing a behavior — add it *there*.

Final design: [`examples/gym-membership/src/membership.ts`](./examples/gym-membership/src/membership.ts)
(plus `membership-plan.ts`, `front-desk.ts`) with tests in
[`examples/gym-membership/tests/gym-membership.test.ts`](./examples/gym-membership/tests/gym-membership.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **13 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Design rule | Test(s) |
|---|---|
| Plan facts guarded | blank name, negative fee, non-positive/fractional limit rejected; no outside assignment at run time |
| Freeze invariant | cumulative days tracked; exceeding the plan limit refused with state unchanged (active, days intact) |
| Lifecycle refusals | unfreeze-from-active, freeze-from-frozen, zero/fractional days — all refused by the membership |
| Terminal cancel | entry/freeze/unfreeze/re-cancel all refuse after cancellation |
| Charge follows status | active fee, frozen 0, cancelled 0 |
| Tell, Don't Ask | desk check-in/freeze/cancel delegate decisions; unknown names throw before any telling; desk duplicate registration refused |

Edge cases deliberately covered: freeze exactly to the limit (allowed),
one day over (refused), invalid freeze inputs (`0`, `1.5`). Not tested:
real payment collection (a collaborator boundary for later stages),
calendar proration of fees (a policy decision, not yet a rule here).

---

## 7. Design decisions and notes

- **Decision made:** business rules (freeze accounting/limits, terminal
  cancel, entry, charge-by-status) live in `Membership` beside the
  state they govern; `FrontDesk` registers and tells; plan stays factual.
- **Alternatives rejected:** anemic DTO + policing service, setter beans,
  external policy object for lifecycle rules — reasons in §4.
- **Local note:** [001-membership-encapsulation-design](./design-decisions/001-membership-encapsulation-design.md)
- **Design review in one breath:** search the codebase for the freeze
  limit — it is mentioned exactly once, by the object that can refuse
  to break it. That grep is the lesson's whole thesis.

---

## 8. Common mistakes / code smells

- **Anemic domain model.** Public-field entities + rule logic duplicated
  across services. Transport DTOs are fine; domain records are not.
- **Setter bypass.** `setStatus`/`setFreezeDaysUsed` let callers forge
  states the lifecycle forbids. Apply §2.3's invalid-object test.
- **Ask-decide-poke.** Reading status/days/plan to decide outside, then
  mutating fields — the decision exists per caller instead of per owner.
- **Policy in the coordinator.** `FrontDesk` growing freeze-limit
  arithmetic “because it already knows the member” — coordinator creep
  (Lesson 02) returning through the encapsulation door.
- **Rich in name only.** Methods that mirror fields
  (`getStatus/setStatus` pairs) with no refusals — costume encapsulation.
- **Hiding legitimate inspection.** Refusing read access needed for
  display/reporting forces callers back to Ask patterns; provide
  honest views (§2.3) while keeping decisions inside.
- **Rules without an owner sentence.** If you cannot say *whose* rule
  it is in one noun phrase, it will end up copy-pasted. Name the owner
  before coding.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. The freeze limit changes from 30 to 60 days. Anemic design vs. rich
   design: what gets edited?
   <details><summary>Answer</summary>Anemic: every caller/service that
   checks the limit (and any that forgot). Rich: the plan limit value —
   `Membership.freeze` enforces it from that one fact.</details>
2. `desk` checks `membership.status === "active"` before calling
   `enterGym()`. Tell or Ask — and what breaks?
   <details><summary>Answer</summary>Ask-decide: the entry rule now
   lives in the desk (and every other caller). `enterGym()` should
   decide itself; the desk only tells.</details>
3. Why is `setStatus("frozen")` dangerous even with a setter guard
   `if (status === "cancelled") throw`?
   <details><summary>Answer</summary>It still skips the freeze-day
   accounting and limit, and lets any caller invent transitions.
   Behavior (`freeze(days)`) carries the whole rule atomically.</details>
4. Which reads are legitimate Asks?
   <details><summary>Answer</summary>Inspection for display/reporting:
   showing status, freeze days used, or charge on a screen/receipt.
   Asking to *look* is fine; asking to *decide the object's own
   behavior* is the smell.</details>
5. Small modification: frozen members may enter on *quiet hours* only
   (a new rule). Where does it live, and what changes in `FrontDesk`?
   <details><summary>Answer</summary>Inside `Membership.enterGym`
   (quiet hours are new entry policy beside status state — perhaps
   `enterGym(now)`). `FrontDesk` keeps telling; possibly it passes
   the hour the decision needs.</details>

Then do the exercise:
[01-hotel-booking](./exercises/01-hotel-booking.md) — put booking rules
inside the booking. Its complete reference solution is always in
[`solutions/`](../../../solutions/01-object-oriented-design/04-encapsulation-in-design/01-hotel-booking/README.md).

---

## 10. Further reading and references

- [GRASP](../../../reference/design-principles/grasp.md) — Information
  Expert: rules beside the data they govern
- [Glossary](../../../docs/glossary/glossary.md) — encapsulation,
  invariant, anemic-adjacent terms (rich model deepens in Stage 6)
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  reading §3's boundaries
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [03-cohesion-and-coupling](../03-cohesion-and-coupling/README.md)
- Next lesson: [05-object-collaboration](../05-object-collaboration/README.md)
  — message passing, Demeter, and delegation chains drawn formally

## Completion check

- [ ] I can place a business rule with its state and defend the owner.
- [ ] I can judge getters/setters by the invalid-object test.
- [ ] I can rewrite an Ask-decide snippet as Tell.
- [ ] I ran the tests and can explain limit/terminal-state proofs.
- [ ] I reviewed anemic-vs-rich trade-offs for boundary DTOs.
- [ ] I completed the exercise without copying the membership solution.
