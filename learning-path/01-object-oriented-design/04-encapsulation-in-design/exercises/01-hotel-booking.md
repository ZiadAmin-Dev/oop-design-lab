# Exercise: Hotel Booking

Apply Stage 1 Lesson 04 in a new domain. A complete reference solution
is always provided under
[`solutions/`](../../../../solutions/01-object-oriented-design/04-encapsulation-in-design/01-hotel-booking/README.md)
— compare your rule placement and tests against it.

## Roadmap location

- **Stage / topic:** 1 — Object-Oriented Design Fundamentals / 04 Encapsulation in Design
- **Prerequisites:** [Lesson 04 — Encapsulation in Design](../README.md)
- **Reference pages:**
  [glossary](../../../../docs/glossary/glossary.md),
  [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)

## Scenario — rules first, code second

A hotel books rooms by the night. House policy:

- a booking starts *pending*; it must be *confirmed* before check-in;
- cancelling a pending booking is free; cancelling a confirmed booking
  costs 20% of its total; after check-in, cancellation is refused;
- completing a checked-in stay charges the full total;
- the total is nightly rate × nights — always, computed by the booking.

## Requirements

Design the booking object and a telling coordinator (plus tests):

- `HotelBooking(reference, guestName, nightlyRate, nights)`: all inputs
  validated (non-blank strings; finite rate `>= 0`; whole nights `> 0`);
  starts `pending`; exposes computed `total`, read-only facts, status,
  and `cancellationFee`;
- lifecycle behavior owned by the booking: `confirm()`, `checkIn()`,
  `complete()` (returns total), `cancel()` (returns the fee per policy
  above) — every out-of-order call refused unchanged;
- `BookingService`: registry + telling only — `registerBooking`
  (Creator, duplicate references rejected), `confirmBooking`,
  `checkInBooking`, `completeBooking`, `cancelBooking` by reference,
  unknown references throwing before anything is told.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No public status/rate setters; no service-side fee/total arithmetic.
- Nights are whole numbers (no date library needed — day counts only).

## Your tasks

1. Write each house rule as a refusal sentence owned by the booking.
2. `HotelBooking` lifecycle + fee rules; test refusals per state.
3. `BookingService` registration + forwarding; unknown-reference tests.
4. No-setter attack test (cast-assign `nightlyRate` at run time).
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Happy path pending → confirmed → checked_in → completed returns total.
- [ ] Pending cancel = 0 fee; confirmed cancel = 20% of total.
- [ ] Check-in/completion/cancel from wrong states all refuse unchanged.
- [ ] Invalid construction inputs rejected (blank, negative, fractional).
- [ ] Service tells only: unknown references throw before any telling.
- [ ] Duplicate references rejected at registration.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — fee is a booking rule</summary>

`cancel()` computes and stores its own fee (0 or 20%) before flipping
status. The service returns that number; it never calculates it.
</details>

<details>
<summary>Hint 2 — total is computed</summary>

`total = nightlyRate × nights` on every access. There is no total
field to desync and no setter to abuse.
</details>

<details>
<summary>Hint 3 — one require helper</summary>

A private `#requireStatus(expected, action)` keeps every refusal
worded consistently — and guarantees throw-before-mutate.
</details>

<details>
<summary>Hint 4 — service = find + tell</summary>

If your service contains a percentage or a status comparison, the
rule escaped its owner. Move it into the booking.
</details>

## Suggested tests

- Behavior to prove: full lifecycle; both cancellation fees; refusals
  from each wrong state (state unchanged after each).
- Edge cases: 0-night and fractional-night rejection, free room
  (rate 0) total/fee = 0, duplicate reference by case.

## Reflection

- Which rule was hardest to place — and what sentence settled its owner?
- Where does the service still *ask* (legitimately, for display) versus
  *tell*? Draw that line explicitly.
- What new policy (late checkout fee? partial refunds?) would strain
  the booking object — and when would a policy collaborator earn its keep?

## Reference solution

Always provided: [Hotel Booking reference solution](../../../../solutions/01-object-oriented-design/04-encapsulation-in-design/01-hotel-booking/README.md)
— `solutions/01-object-oriented-design/04-encapsulation-in-design/01-hotel-booking/`
with its own `package.json`, `src/hotel-booking.ts`,
`src/booking-service.ts`, and `tests/hotel-booking.test.ts`
(11 tests passing, typecheck clean).
