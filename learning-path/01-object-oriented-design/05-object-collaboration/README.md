# Lesson: Object Collaboration

Object collaboration: message passing, delegation in conversation,
the Law of Demeter, and message chains (train wrecks).

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 1 — Object-Oriented Design Fundamentals
- **Topic folder:** `learning-path/01-object-oriented-design/05-object-collaboration/`
- **Prerequisites:** [Lesson 04 — Encapsulation in Design](../04-encapsulation-in-design/README.md)
  (Tell Don't Ask is this lesson's message-passing view) and Stage 0
  Lessons 05–06 (composition structure, delegation behavior).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [sequence diagram notation](../../../reference/uml/sequence-diagrams.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- describe a method call as a message: sender, receiver, selector,
  arguments, reply — and design conversations, not just classes;
- apply the Law of Demeter in its practical form: talk only to
  neighbours, never chain through strangers;
- recognize train-wreck chains and rewrite them as one-hop messages
  (move the behavior to the middle object);
- judge when a chain is a deliberate fluent API vs. accidental coupling.

---

## 1. Problem / motivation

A smart-home app must turn on every light in the living room. The
controlling code, written by reaching through the object graph:

```typescript
// A "train wreck": one expression, three strangers' internals.
house.getRoom("Living Room").getLights()[0].turnOn();
house.getRoom("Living Room").getLights()[1].turnOn();
// ...one line per light. The caller knows: houses hold rooms,
// rooms expose light lists, index 0 is the ceiling light.
```

It works today. Tomorrow the living room splits into
`LivingRoom` + `Kitchen` zones, lights become *groups*, and every
such chain in the app breaks at once — although **none of the callers'
actual need changed**: "turn on this room's lights".

The disease is not the objects; it is the *conversation shape*. The
caller skipped two owners to operate a grandchild directly.

**Pause and predict:** if rooms internally became floors → rooms →
lights, how many chain callers break? How many one-hop callers
(`house.turnOnRoomLights("Living Room")`) break?

---

## 2. Concept explanation

### 2.1 Message passing: calls are conversations

In object thinking, a method call is a **message**:

```text
sender ──(selector + arguments)──▶ receiver ──(reply)──▶ sender
```

`room.turnOnAllLights()` says: *Room, you know your lights; do this,
useless to me how.* The sender depends on the receiver's **promise**
(name + meaning), never on the receiver's internals. Design therefore
has two products per object: its state/rules (Lesson 04) and its
**conversations** — who may ask it what, in which order. Sequence
diagrams draw conversations; class diagrams alone cannot.

### 2.2 Collaboration: objects work through neighbours

Objects rarely act alone; they **collaborate** by exchanging messages:

```text
User → HouseController.turnOnRoomLights("Living Room")
     → Room.turnOnAllLights()
     → each SmartLight.turnOn()
```

Each hop is a complete, meaningful request between neighbours that
*know each other legitimately*: controller holds rooms, room holds
lights. Nobody needs a map of the whole graph. This is delegation
(Stage 0, Lesson 06) seen as a conversation pattern: forwarding with
added value at every hop (find the room, guard existence, count results).

### 2.2 The Law of Demeter: talk to neighbours, not strangers

The **Law of Demeter** ("don't talk to strangers") limits a method to
sending messages primarily to:

1. **itself** (`this`),
2. its **arguments**,
3. its **own fields** (objects it holds),
4. objects it **created locally**.

It should *not* send messages to objects returned by other calls —
the **strangers** at the end of a chain. Practical form for this
curriculum:

> **Call methods on objects you legitimately hold or were given.
> Never chain through a returned object to reach its internals.
> If you need a grandchild's service, ask its parent to do it.**

`house.turnOnRoomLights("Living Room")` obeys the law: House talks to
its Room (a held field object), Room talks to its Lights (held).
`house.getRoom(...).getLights()[0].turnOn()` breaks it twice: the
caller reaches a stranger (the light) through two intermediaries it
has no relationship with.

### 2.3 Message chains (train wrecks) and their cost

A **message chain** is `a.b().c().d()` style navigation. Costs compound:

- **Structural coupling × hops:** every intermediate's shape is now
  your caller's dependency; reorganize any level, break all chains.
- **Knowledge duplication:** every caller must know the full path
  (house→rooms→list→index→bulb) — the path *is* internal architecture.
- **Testing pain:** proving one hop drags the whole graph into fixtures.

Chains are not automatically evil (§2.5) — accidental chains through
domain objects are the smell. The fix is almost always *move the
behavior to the middle object*: `Room.turnOnAllLights()` replaces
N caller chains with one owned operation.

### 2.4 Fixing a chain: give the middle object the job

Recipe, applied throughout the lab:

1. Find the repeated chain `x.a().b().work()`.
2. Ask: *whose conversation is `work()`?* The middle object (`a`'s owner
   or `a` itself) that already holds the stranger legitimately.
3. Add one honest method there (`turnOnAllLights`, `shippingCity()`),
   implemented by that owner talking to **its** neighbour.
4. Rewrite callers to the one-hop method; delete chain knowledge.

The middle object shrinks callers' required knowledge from *k
structures* to *one promise* — Demeter compliance as a refactoring,
not a prohibition list.

### 2.5 Legitimate chains (don't over-apply the law)

Some chains are *designed interfaces*, not leaks:

- **Fluent builders** (`query.select(...).from(...).where(...)` return
  `this` on purpose — the chain is the public API, documented as such);
- **Standard library pipelines** (`str.trim().toLowerCase()` — the
  returned object is the same conceptual value);
- **Local temporaries** inside one cohesive method
  (`const city = order.customer.city` after order already validated
  the customer — still, prefer `order.shippingCity()` when it exists).

The judgment: *is this chain the object's promised interface, or its
internal architecture escaping?* Promised → keep. Escaping → move the
behavior (§2.4).

### 2.6 What collaboration design does not solve

- Demeter compliance does not fix wrong boundaries (Lesson 02): one-hop
  messages between wrongly-split objects are still wrong.
- It does not forbid returning objects: `findByTitle` returning a task
  for collaboration is legitimate — the law governs *chaining through*,
  not returning.
- Message diagrams do not execute: sequence diagrams are design
  claims that tests must keep honest (§6).

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/smart-home/`](./examples/smart-home/README.md).

### Step A — The leaf worker: `SmartLight` guards itself

```typescript
export class SmartLight {
  #isOn = false;
  #brightness: number;

  public turnOn(): void { this.#isOn = true; }
  public turnOff(): void { this.#isOn = false; }

  public setBrightness(brightness: number): void {
    if (!this.#isOn) throw new Error(`Cannot set brightness on "${this.#name}" while it is off.`);
    // whole-number 0..100 range check...
    this.#brightness = brightness;
  }
}
```

### Step B — The middle object absorbs the chain

```typescript
export class Room {
  #lights: SmartLight[] = [];

  public addLight(name: string, initialBrightness?: number): SmartLight { /* Creator + duplicate guard */ }

  /** Callers ask the room; the room talks to its own lights. */
  public turnOnAllLights(): number {
    for (const light of this.#lights) {
      light.turnOn();
    }
    return this.lightsOnCount;
  }

  public turnOffAllLights(): void {
    for (const light of this.#lights) {
      light.turnOff();
    }
  }
}
```

### Step C — The controller talks one hop at a time

```typescript
export class HouseController {
  #rooms: Room[] = [];

  public addRoom(name: string): Room { /* Creator + duplicate guard */ }

  /** One hop: controller → room. The caller never meets a light. */
  public turnOnRoomLights(roomName: string): number {
    return this.#findRoom(roomName).turnOnAllLights();
  }

  public lightsOnCount(): number {
    return this.#rooms.reduce((sum, room) => sum + room.lightsOnCount, 0);
  }
}
```

Usage contrast — the §1 chain, rewritten:

```typescript
// ✗ train wreck (forbidden shape, shown for recognition):
// house.getRoom("Living Room").getLights()[0].turnOn();

// ✓ one hop per owner:
house.turnOnRoomLights("Living Room"); // controller → room → lights
```

**Read the class diagram as:** "ownership chain controller→rooms→
lights, conversations flowing neighbour-to-neighbour. No caller holds
a path longer than one message from the object it addresses." The
message flow is in
[`diagrams/02-turn-on-sequence.md`](./diagrams/02-turn-on-sequence.md);
the chain-vs-hop comparison in
[`diagrams/03-message-chains.md`](./diagrams/03-message-chains.md).

```mermaid
classDiagram
    class HouseController {
        -rooms
        +addRoom(name) Room
        +turnOnRoomLights(roomName) int
        +turnOffRoomLights(roomName) void
        +lightsOnCount() int
    }
    class Room {
        -lights
        +addLight(name) SmartLight
        +turnOnAllLights() int
        +turnOffAllLights() void
        +lightsOnCount() int
    }
    class SmartLight {
        -name
        -isOn
        -brightness
        +turnOn() void
        +turnOff() void
        +setBrightness(n) void
    }
    HouseController --> Room : holds and tells
    Room --> SmartLight : holds and tells
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Train-wreck chains from callers (§1) | Zero design effort; reaches anything immediately | Callers coupled to every internal hop; reorganizations break all chains; testing drags the whole graph | Rejected for domain navigation |
| **Chosen:** one-hop messages, behavior pulled into middle objects | Structure can change behind each owner; callers depend on promises; sequences are drawable/testable | Middle objects gain methods (`turnOnAllLights`, `shippingCity`) that must be designed intentionally | Chosen for this lesson |
| Expose everything, document the paths | Honest about coupling; no new methods | Documentation does not decouple: paths still break on restructure | Rejected: comments are not boundaries |
| Single god controller doing all hops | One place to look | Controller knows every structure — the §1 disease centralized | Rejected: chains move, coupling stays |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `SmartLight(name, initialBrightness = 100)`: off at birth; guarded
   brightness (whole 0–100, only while on).
2. `Room(name)`: `addLight` Creator with duplicate rejection;
   `turnOnAllLights`/`turnOffAllLights` delegating per light;
   `lightsOnCount`, `findLight`.
3. `HouseController`: `addRoom` Creator with duplicate rejection;
   `turnOnRoomLights`/`turnOffRoomLights` one-hop telling;
   `lightsOnCount` summed over rooms; unknown rooms throw before delegating.

Build it in small steps:

1. **Leaf first.** Light guards alone — no room exists yet.
2. **Middle object.** Room creation + all-lights delegation.
   *Pause:* callers now need *what* from a room? Write that as the
   room's public list before coding it.
3. **Controller.** Room registry + one-hop telling. Predict the
   lights-on count after turning one of two rooms off.
4. **Chain hunt.** Grep your own code for `).` chains through domain
   objects. Each one is a missing middle-object method — usually.
5. **Restructure proof (mental test).** If rooms became floors→rooms,
   which *caller* lines break in each design? (Target: none.)

Final design: [`examples/smart-home/src/house-controller.ts`](./examples/smart-home/src/house-controller.ts)
(plus `room.ts`, `smart-light.ts`) with tests in
[`examples/smart-home/tests/smart-home.test.ts`](./examples/smart-home/tests/smart-home.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **10 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Collaboration idea | Test(s) |
|---|---|
| Leaf self-guards | brightness only while on, whole 0–100; invalid names/initial brightness rejected |
| Room delegates to lights | `turnOnAllLights` returns count and flips every light; duplicates rejected; find-by-name for true collaborators |
| Controller one-hop telling | whole-house flow driven only through controller messages; turning one room off leaves the other lit |
| Fail-fast lookup | unknown room throws; no light anywhere changes |
| Live structure honesty | counts read through owners (controller sums rooms, room counts lights) — no cached copies to desync |

Edge cases deliberately covered: duplicate room/light names
(case-insensitive), brightness boundaries. Not tested: hardware
protocols (lights are domain objects here), concurrent presses
(Stage 10).

---

## 7. Design decisions and notes

- **Decision made:** conversations are neighbour-to-neighbour —
  controller tells rooms, rooms tell lights; callers never chain
  through returned collections to reach grandchildren. Middle objects
  own the operations their callers repeatedly chain through
  (`turnOnAllLights`, and in the exercise `shippingCity`).
- **Alternatives rejected:** caller-side train wrecks, exposed
  internals with documented paths, god controller — reasons in §4.
- **Local note:** [001-smart-home-collaboration](./design-decisions/001-smart-home-collaboration.md)
- **Design review in one breath:** put a finger on any arrow in the
  sequence diagram and name the neighbour relationship that justifies
  it. An arrow you cannot justify is a Demeter violation looking for a home.

---

## 8. Common mistakes / code smells

- **Train-wreck navigation.** `a.getB().getC().doWork()` in domain
  callers — each hop is a structural dependency you did not mean to publish.
- **Getter ladders.** `getCustomer().getAddress().getCity()` chains
  built because intermediate objects expose raw fields. Give the
  *middle* object the sentence-level method (`shippingCity()`).
- **Returning internals for convenience.** Handing back the live list
  so callers can chain (`rooms[0].lights[2]...`) — both a leak
  (Lesson 02) and a chain factory.
- **Demeter absolutism.** Banning every fluent chain breaks designed
  builders and standard pipelines (§2.5). Judge promised interface
  vs. escaped architecture, not dot count.
- **Wrong-direction calls.** Lights invoking the room/controller
  mid-operation (cycles) — conversations flow downhill: holder → held.
- **God narrator.** One controller method performing every hop's work
  itself (turning bulbs one by one through chains) — the chain moved
  into the controller instead of being dissolved into owners.
- **Undrawn conversations.** Collaborations that exist only in code
  order-of-calls folklore; the sequence diagram (§3) is a design
  artifact, kept honest by tests.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. `house.getRoom("Living Room").getLights()[0].turnOn()` — name every
   structural fact the caller now depends on.
   <details><summary>Answer</summary>Houses expose rooms by name;
   rooms expose a light list; index 0 is a specific light; lights turn
   on directly. Restructure any level and the caller breaks.</details>
2. State the Law of Demeter in this curriculum's practical form.
   <details><summary>Answer</summary>Talk only to neighbours you hold,
   were given, or created: self, arguments, fields, locals. Never
   chain through returned objects to their internals — ask the middle
   object to do the work.</details>
3. Why place `turnOnAllLights()` on `Room` rather than looping lights
   in the controller?
   <details><summary>Answer</summary>The room legitimately holds the
   lights; the operation is a room-level sentence. The controller
   stating it keeps controller→room as its only conversation.</details>
4. A fluent builder chain `q.select().from().where().build()` — Demeter
   violation?
   <details><summary>Answer</summary>No: the chain is the *promised*
   public interface (each call returns the same builder concept).
   Violations are accidental chains through internal structures.</details>
5. Small modification: lights gain *scenes* (groups inside a room).
   Which caller lines break in the one-hop design?
   <details><summary>Answer</summary>None outside `Room`: scenes are
   room-internal organization behind `turnOnAllLights`/scene methods.
   Chain callers would break at the lights hop immediately.</details>

Then do the exercise:
[01-parcel-fulfilment](./exercises/01-parcel-fulfilment.md) — replace a
`getCustomer().getCity()` chain with a one-hop design. Its complete
reference solution is always in
[`solutions/`](../../../solutions/01-object-oriented-design/05-object-collaboration/01-parcel-fulfilment/README.md).

---

## 10. Further reading and references

- [Sequence diagram notation](../../../reference/uml/sequence-diagrams.md)
  — drawing conversations honestly
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  holding vs. reaching, in §3
- [Glossary](../../../docs/glossary/glossary.md) — dependency, coupling,
  collaboration terms
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [04-encapsulation-in-design](../04-encapsulation-in-design/README.md)
- Next lesson: [06-design-for-change](../06-design-for-change/README.md)
  — variation points this lesson's boundaries anticipate

## Completion check

- [ ] I can state Demeter practically and spot a train wreck on sight.
- [ ] I can rewrite a chain by moving behavior into the middle object.
- [ ] I can distinguish promised fluent chains from accidental ones.
- [ ] I ran the tests and can trace the three-hop sequence.
- [ ] I reviewed back-call and god-narrator smells.
- [ ] I completed the exercise without copying the smart-home solution.
