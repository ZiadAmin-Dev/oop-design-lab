# Exercise: Workshop Booking

Apply Stage 3 Lesson 07 (Additional Principles) in a new domain. A
complete reference solution is always provided under
[`solutions/`](../../../../solutions/03-design-principles/07-additional-principles/01-workshop-booking/README.md)
— compare your principle map and tests against it.

## Roadmap location

- **Stage / topic:** 3 — Design Principles / 07 Additional Principles
- **Prerequisites:** [Lesson 07 — Additional Principles](../README.md),
  [Lesson 06 — DIP](../../06-solid-dip/README.md) (contracts worth
  programming to were Lesson 06's subject; here they are one of eight
  balancing habits)
- **Reference pages:**
  [SOLID](../../../../reference/design-principles/solid.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — the enthusiastic first version

A makerspace desk books seats for workshops. The first version grows a
subclass pile (`OnlineWorkshop extends Workshop` overriding seat rules),
news up its own storage and announcement log inside the booking class,
lets callers chain `booking.workshop.mode.placeLabel`, copies the
blank-text guard into every file — and already contains a waitlist
engine and a certificate generator nobody requested. Every change
request touches three files, and half the code serves features that do
not exist yet.

## Requirements

Rebuild it small, applying the eight principles where they earn their
place (plus tests):

- `Workshop(id, title, mode)`: facts composed with a `DeliveryMode`
  contract — `RoomDeliveryMode(label, seatLimit)` and
  `OnlineDeliveryMode(seatLimit = 50)`; no workshop subclass hierarchy;
- `Booking(workshop, memberName)`: one-hop answers (`workshopId()`,
  `workshopTitle()`, `placeLabel()`); `cancel()` is terminal — a second
  cancel throws instead of silently succeeding;
- `WorkshopRepository` / `BookingNotifier` contracts with in-memory /
  log implementations; duplicate workshop ids rejected;
- `BookingService(repository, notifier)`: sequencing and the
  seat-limit rule only — unknown or full workshops refuse *before* any
  notification; a cancelled seat frees up for a new booking;
- one shared validation home for the guards every class reuses.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- The service must not construct its repository or notifier.
- No waitlist, certificates, pricing, or reminders — if you miss them,
  name them in your reflection as deliberate KISS/YAGNI absences.
- Callers must not chain through booking → workshop → mode.

## Your tasks

1. Map each §scenario smell to the principle that answers it.
2. Contracts and facts first; composition over a subclass pile.
3. One-hop booking answers and the terminal cancel transition.
4. Service sequencing with refusal-before-notify proof.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Room and online modes both drive the service unmodified.
- [ ] Full workshops refuse the next booking and notify nobody.
- [ ] Cancelling frees the seat; double-cancel throws.
- [ ] Fake repository/notifier drive the service unchanged.
- [ ] Duplicate workshop ids and blank inputs rejected.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — delivery is a collaborator, not a subclass</summary>

`Workshop` holds a `DeliveryMode`; the two implementations answer
`seatLimit()` and `placeLabel()`. “Online-ness” composes in, it does
not inherit in.
</details>

<details>
<summary>Hint 2 — ask booking, not booking.workshop.mode</summary>

Give `Booking` one-hop methods that delegate internally; callers stay
one hop from what they asked.
</details>

<details>
<summary>Hint 3 — refuse before you announce</summary>

Check unknown/full first, create the booking second, notify last — a
refused booking must leave the notifier silent.
</details>

<details>
<summary>Hint 4 — the guards get one home</summary>

Blank-text and whole-number checks live in one validation module;
every class imports them. That is DRY earning its keep — once.
</details>

## Suggested tests

- Behavior to prove: mode contracts, seat-limit refusal, cancel/rebook.
- Edge cases: blank ids/titles/names, seat limit 0/non-integer, double
  cancel, unknown workshop, duplicate registration, null collaborators.

## Reflection

- Which principle did you *refuse* somewhere, and what did refusing buy
  (KISS/YAGNI)? Name the absent feature you are proudest of not building.
- Where did DRY and simplicity pull against each other in your code?
- A waitlist is requested tomorrow: which existing seams absorb it,
  and what still changes? (If everything changes, revisit.)

## Reference solution

Always provided: [Workshop Booking reference solution](../../../../solutions/03-design-principles/07-additional-principles/01-workshop-booking/README.md)
— `solutions/03-design-principles/07-additional-principles/01-workshop-booking/`
with its own `package.json`, `src/`, and `tests/workshop-booking.test.ts`
(13 tests passing, typecheck clean).
