# Lesson: Polymorphism

Polymorphism: one call shape, many behaviors — runtime dispatch through
base types and interfaces, upcasting, safe narrowing vs. unsafe casts,
substitutability, and the limits of type-switching.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/04-polymorphism/`
- **Prerequisites:** [Lesson 03 — Inheritance](../03-inheritance/README.md)
  (subtypes, overriding, abstract classes) — this lesson *uses* those
  subtypes through base references.
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- explain runtime dispatch: the actual object's class picks the method;
- program to a base type or interface and store mixed subtypes together;
- add a new subtype without editing callers (open/closed flavor);
- narrow safely with `instanceof` and recognize unsafe `as` assertions;
- spot type-switches (`if (x instanceof ...)`) as polymorphism debt.

---

## 1. Problem / motivation

An app must notify users by email, SMS, and push. Each channel formats
the message differently and validates recipients differently:

- email: recipient must look like an address (`name@example.com`);
- SMS: recipient must be digits (optionally leading `+`);
- push: any non-blank device id.

The quick design repeats a type-switch at every call site:

```typescript
function send(channelKind: string, recipient: string, message: string): string {
  if (channelKind === "email") {
    // email formatting + email validation...
  } else if (channelKind === "sms") {
    // sms formatting + sms validation...
  } else if (channelKind === "push") {
    // push formatting...
  }
  throw new Error("unknown channel");
}
```

Feel the pain:

1. **Every caller re-implements (or reuses) the switch**, and must
   remember every branch correctly.
2. **A new channel edits the center.** "Carrier pigeon" tomorrow means
   hunting down every switch — and every caller that *should* have
   switched but didn't.
3. **Kind knowledge leaks outward.** Callers must know channel kinds
   exist at all; the formatting rules live far from the channels.

The polymorphic answer: **make each channel an object behind one
contract (`NotificationChannel`), store them through that contract,
and let the actual object answer `send(...)`**. Callers write one call
shape forever.

**Pause and predict:** with the switch design, how many edits add a
"carrier pigeon" channel that must exist? With polymorphic objects?

---

## 2. Concept explanation

### 2.1 One call shape, many behaviors

**Polymorphism** (runtime dispatch, dynamic dispatch) means a single
call expression — `channel.send(recipient, message)` — executes
*different code* depending on the actual object's class. The caller
writes the call once; the object in hand decides the behavior.

In TypeScript/JavaScript this is built in: method lookup follows the
object's class (prototype chain), so an override in a subclass — or an
implementation of an interface — is selected at run time, not written
time. Lesson 03 built the subtypes; this lesson is about *using* them
without knowing which one you hold.

### 2.2 Programming to the contract: base type or interface

Callers depend on the **contract type** — an abstract base class *or*
an interface (`NotificationChannel` here):

```typescript
const channels: NotificationChannel[] = [
  new EmailChannel(),
  new SmsChannel(),
  new PushChannel(),
];
```

Both work for dispatch. Choose by what is shared (Lesson 03's rule):
abstract class when implementations share state/workflow; interface
when they share only a capability — the common case for channels,
strategies, and parts (Lesson 05 builds on this).

### 2.3 Upcasting and mixed collections

Storing a subclass instance in a base-typed variable or list is an
**upcast** — safe, because the subtype honors the contract. Mixed
collections (`NotificationChannel[]`, `Shape[]`) are polymorphism's
home turf: one loop, many behaviors, zero kind checks in the loop.

The compiler restricts you to base members through the reference
(`send` yes, email-only helpers no) — that restriction is the point:
callers depend only on what every subtype promises.

### 2.4 Open/closed flavor: new kinds without editing callers

A new channel kind is a new implementation of the contract, passed in
at assembly time. `Notifier` never changes when a
carrier-pigeon channel arrives (the lab tests prove this with a fake).
"Inheritance" designs that require editing a central switch for every
new kind fail this test — that is the practical meaning of
open-for-extension here.

### 2.5 Safe narrowing vs. unsafe assertion

Sometimes outside code genuinely needs subtype-specific behavior.
Two very different tools:

- **`instanceof` narrowing (safe):** run-time proof. Inside the branch
  the compiler knows the subtype; outside, no lie is told.

  ```typescript
  if (channel instanceof EmailChannel) {
    channel.send("a@b.co", "hi"); // verified subtype
  }
  ```

- **`as` assertion (unsafe):** `channel as EmailChannel` asserts with
  no check. If the object is really an SMS channel, the compiler
  believes you and run time disagrees — later calls fail confusingly
  far from the lie.

Teaching rule: narrow with `instanceof` (or restructure so no cast is
needed). A design needing `as` everywhere wants more behavior pushed
behind the contract, not more assertions.

### 2.6 Substitutability: the fine print of dispatch

Polymorphism only pays if every subtype honors the contract's spirit:
same parameters accepted, promises kept, no surprising refusals.
A channel that throws on *valid* recipients "because it feels like it"
breaks every caller written against the contract. Stage 3 formalizes
this as Liskov Substitution; here, keep the lab rule visible:
**overrides may specialize formatting, never break the promise.**

### 2.7 Limits: when dispatch is not the answer

- **Type-switches in disguise:** `if (x instanceof A) ... else if (x instanceof B)`
  at many call sites means behavior is *not* behind the contract —
  push it into the subtypes instead.
- **Unrelated kinds:** polymorphism needs a truthful shared contract.
  Forcing unrelated objects behind one interface creates a fat,
  lying contract.
- **Dispatch hides flow:** a chain of polymorphic calls can be harder
  to trace than a straight-line switch for tiny, fixed sets. Small
  closed sets may honestly stay switches — revisit when kinds grow.

### 2.8 What polymorphism does not solve

- It does not choose the contract: finding the *right* shared
  signature is still design work (§5).
- It does not replace composition: Lesson 05 assembles behavior from
  parts; polymorphism is how those parts plug in.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/notifications/`](./examples/notifications/README.md).

### Step A — The contract and three implementations

```typescript
export interface NotificationChannel {
  send(recipient: string, message: string): string;
}

export class EmailChannel implements NotificationChannel {
  public send(recipient: string, message: string): string {
    const to = requireRecipient(recipient);
    const body = requireMessage(message);
    if (!to.includes("@")) {
      throw new Error("Email recipient must contain '@'.");
    }
    return `EMAIL to ${to}: ${body}`;
  }
}
// SmsChannel: digits-only recipient. PushChannel: any non-blank id.
```

Same signature, different rules and formats — each implementation
protects its own recipient shape (Lesson 02's encapsulation, per kind).

### Step B — The caller programs to the contract only

```typescript
export class Notifier {
  #channels: NotificationChannel[];

  constructor(channels: NotificationChannel[]) {
    if (channels == null || channels.length === 0) {
      throw new Error("At least one notification channel is required.");
    }
    this.#channels = [...channels]; // copy: caller mutation cannot reach in
  }

  public broadcast(recipient: string, message: string): string[] {
    return this.#channels.map((channel) => channel.send(recipient, message));
  }
}
```

Read that loop slowly: there is **no branch on kind**. Each `send` is
resolved against the actual object at run time. The interaction —
loop, dispatch, fail-fast — is drawn in
[`diagrams/02-broadcast-sequence.md`](./diagrams/02-broadcast-sequence.md).

### Step C — New kinds arrive without edits

```typescript
const carrierPigeon: NotificationChannel = {
  send: (recipient, message) => `PIGEON to ${recipient}: ${message}`,
};

new Notifier([new PushChannel(), carrierPigeon]).broadcast("roof-9", "coo");
// ["PUSH to roof-9: coo", "PIGEON to roof-9: coo"]
```

`Notifier` was not edited, recompiled against a new switch, or even
aware. That is the payoff sentence of this lesson.

### Step D — When subtype access is truly needed: narrow, don't assert

```typescript
const channel: NotificationChannel = new EmailChannel();

if (channel instanceof EmailChannel) {
  channel.send("a@b.co", "hi"); // verified: safe
}
// channel as EmailChannel  // compiles either way; lies when wrong
```

**Read the class diagram as:** "one contract (`NotificationChannel`),
many implementations. Callers hold the contract type; the actual
objects — including fakes written in tests — supply the behavior."

```mermaid
classDiagram
    class NotificationChannel {
        <<interface>>
        +send(recipient, message) String
    }
    class EmailChannel {
        +send(recipient, message) String
    }
    class SmsChannel {
        +send(recipient, message) String
    }
    class PushChannel {
        +send(recipient, message) String
    }
    class Notifier {
        -channels
        +broadcast(recipient, message) String[]
    }
    NotificationChannel <|.. EmailChannel
    NotificationChannel <|.. SmsChannel
    NotificationChannel <|.. PushChannel
    Notifier --> NotificationChannel : holds and dispatches to
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Central type-switch (§1) | No types to design; fine for a fixed tiny set | Every new kind edits every switch; kind knowledge leaks to callers | Rejected once kinds grow or callers multiply |
| **Chosen:** contract + implementations + dispatch loop | Callers kind-agnostic; new kinds plug in; fakes substitute in tests | Contract must be designed well; dispatch flow is indirect to trace | Chosen for this lesson |
| Abstract-class channels instead of an interface | Shared validation/state could live in base | Forces a hierarchy; unrelated channels (pigeon!) must shoehorn in | Equivalent dispatch; interface chosen because only the capability is shared |
| Switch inside one `send` dispatcher class | One entry point | The switch pain moves inside one class and grows there | Rejected: costume change, same pain |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `NotificationChannel` contract: `send(recipient, message): string`.
2. `EmailChannel` (`@` required), `SmsChannel` (digits/`+` only),
   `PushChannel` (any non-blank id); all reject blank recipient/message.
3. `Notifier(channels)`: non-empty, null-free, defensively copied;
   `broadcast` dispatches in order, fail-fast on first throw.

Build it in small steps:

1. **Contract + one channel.** Write `EmailChannel`; predict its
   results and refusals.
2. **Two more kinds.** Notice the signature never changes while rules
   diverge per kind — that divergence is safe *because* the contract
   is common.
3. **The loop.** `Notifier.broadcast` with no `instanceof` anywhere.
   *Pause:* where does this loop "know" each kind? (It must not.)
4. **A fake kind.** Add a test-only channel object literal; predict
   `Notifier`'s behavior unchanged.
5. **Narrowing.** Write the `instanceof` branch, then the `as`
   version, and feed the `as` version the wrong kind to feel the lie.

Final design:
[`examples/notifications/src/notification-channel.ts`](./examples/notifications/src/notification-channel.ts)
plus `notifier.ts`, tests in
[`examples/notifications/tests/notifications.test.ts`](./examples/notifications/tests/notifications.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **15 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Polymorphism idea | Test(s) |
|---|---|
| Per-kind behavior behind one contract | email/SMS/push formats; per-kind recipient rules |
| Dispatch in a loop | recording fakes prove order A→B→C with identical call shape |
| Open/closed | carrier-pigeon fake joins with zero `Notifier` edits |
| Fail-fast dispatch | first refusing channel stops the broadcast |
| Safe narrowing | `instanceof EmailChannel` branch before subtype use |
| Construction protection | empty list, null entry, caller-list mutation after construction |

Not tested (honestly out of scope): network delivery (results are
formatted strings — the design point is dispatch, not I/O), and
`new` of abstract bases (Lesson 03's compile-time wall).

---

## 7. Design decisions and notes

- **Decision made:** interface contract (capability-only sharing),
  implementations per kind, `Notifier` dispatching through the
  contract with fail-fast semantics; defensive copy of the channel list.
- **Alternatives rejected:** call-site type-switches, dispatcher-class
  switch costume, abstract-class channels (no shared state to justify).
- **Local note:** [001-notifications-dispatch-design](./design-decisions/001-notifications-dispatch-design.md)
- **Design review in one breath:** callers depend only on the promise
  `send`; kinds evolve independently; the one dishonesty risk to police
  is substitutability — every implementation must honor the contract
  for inputs the contract declares valid.

---

## 8. Common mistakes / code smells

- **Type-switches everywhere.** Repeated `instanceof` chains in
  callers = behavior that belongs behind the contract. One `instanceof`
  for a genuinely subtype-only feature is fine; a pattern is debt.
- **Blind `as` downcasts.** Assertions that skip verification fail far
  from the lie. Narrow (`instanceof`) or redesign the contract.
- **Fat contracts.** An interface with twelve methods where each kind
  implements three honestly and stub-throws nine — split contracts by
  capability instead.
- **Kind strings instead of types.** `"email"`/`"sms"` string tags
  re-create the switch pain with typos. Prefer objects behind types.
- **Subtypes breaking the promise.** Refusing contract-valid inputs or
  silently changing meaning — substitutability violations that make
  polymorphic callers unsafe (Stage 3 deepens this).
- **Dispatch to nowhere.** If only one kind will ever exist, a plain
  function is simpler. Polymorphism earns its keep with real variation.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. `channel.send(...)` is called on a `NotificationChannel` reference
   holding an `SmsChannel`. Which code runs, and what decides?
   <details><summary>Answer</summary>`SmsChannel.send` runs. The actual
   object's class decides at run time (dispatch); the declared type
   only limits what callers may say.</details>
2. Why does `Notifier` need no edit when the carrier-pigeon channel
   arrives?
   <details><summary>Answer</summary>It depends only on the contract.
   Any implementation passed in is dispatched automatically — new
   kinds plug in at assembly time.</details>
3. `channel as EmailChannel` compiles. Why is it still a design smell
   when the channel might be SMS?
   <details><summary>Answer</summary>`as` asserts without checking.
   The compiler believes the lie; run time fails later and confusingly.
   `instanceof` narrowing verifies first.</details>
4. Code reviews show `if (x instanceof Email) ... else if (x instanceof Sms)`
   in six callers. What is the fix?
   <details><summary>Answer</summary>Move the branched behavior behind
   the contract (a method each subtype implements) and call through
   the base type — replace switches with dispatch.</details>
5. Small modification: a channel must also report its delivery cost.
   Contract change or subtype addition — and what's the risk?
   <details><summary>Answer</summary>Adding `cost()` to the contract
   forces *every* implementation to change (fat-contract risk). Prefer
   a separate small contract for cost-capable channels, or a default
   in an abstract base if sharing is real.</details>

Then do the exercise:
[01-shapes](./exercises/01-shapes.md) — dispatch area/perimeter over
mixed subtypes. Its complete reference solution is always in
[`solutions/`](../../../solutions/00-oop-foundations/04-polymorphism/01-shapes/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html)
  — contracts that dispatch polymorphically
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  reading realization (`<|..`) in §3
- [Glossary](../../../docs/glossary/glossary.md) — polymorphism,
  interface, subtype terms
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [03-inheritance](../03-inheritance/README.md)
- Next lesson: [05-composition](../05-composition/README.md) — assembling
  behavior from parts instead of inheriting it

## Completion check

- [ ] I can explain dispatch vs. type-switching in one paragraph.
- [ ] I can program to a base type/interface over mixed subtypes.
- [ ] I can say when narrowing is legitimate and why `as` is not.
- [ ] I ran the tests and can explain the open/closed proof.
- [ ] I reviewed substitutability risks in overrides.
- [ ] I completed the exercise without copying the notifications solution.
