# Exercise: Bike Rental

Apply Stage 1 Lesson 01 in a new domain. A complete reference solution
is always provided under [`solutions/`](../../../../solutions/01-object-oriented-design/01-object-oriented-thinking/01-bike-rental/README.md)
— compare your discovered objects and tests against it.

## Roadmap location

- **Stage / topic:** 1 — Object-Oriented Design Fundamentals / 01 Object-Oriented Thinking
- **Prerequisites:** [Lesson 01 — Object-Oriented Thinking](../README.md)
- **Reference pages:**
  [glossary](../../../../docs/glossary/glossary.md),
  [GRASP](../../../../reference/design-principles/grasp.md)

## Scenario — read, then discover

> A bike rental shop lends bikes to customers. Each bike has an id and a
> model, and is either available or rented out. A customer books one
> bike for a whole number of hours. The price is the hours multiplied by
> an hourly rate, and rates may change over time without rewriting
> bookings. Starting a rental sends the bike out; finishing brings it
> back and charges the booking.

## Requirements

First, run the lesson's method on the paragraph: filter candidates
(actor / value / object / external), then write know/do/refuse for each
surviving object. Then implement:

- `Bike(bikeId, model)`: non-blank identity/model; owns availability —
  `rentOut()` / `returnBike()` with invalid transitions rejected;
- `RatePolicy` contract (`chargeFor(hours)`) with `HourlyRatePolicy`
  (validated rate `> 0`); pricing knowledge lives in the policy, so
  rates can change by supplying a different policy;
- `Rental(customerName, bike, hours, ratePolicy)`: validated inputs;
  `totalCharge()` delegated to the policy; `start()` sends the bike
  out; `finish()` brings it back, returns the charge, and refuses to
  run twice.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- Behavior-oriented: no public fields for rental state; no god
  `RentalShop` service manipulating bike internals.
- The customer stays an actor unless you can name customer *behavior*
  the requirements demand — justify any class you add beyond
  Bike/Rental/policy with a know/do/refuse sentence.

## Your tasks

1. Underline nouns; write the filter table (actor/value/object/external).
2. For survivors, write know/do/refuse lines before coding.
3. Implement the three pieces; wire a rental by hand.
4. Tests: bike transition guards, delegated charge, start/finish
   collaboration, double-finish refusal, construction validation.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Filter table exists in your notes: customer, bike, hours, rate,
      booking/rental each classified with a reason.
- [ ] A bike refuses double rent-out and return-when-available.
- [ ] `totalCharge()` delegates to the injected policy (recording fake
      proves the message and argument).
- [ ] `finish()` returns the charge exactly once; second finish and
      restart-after-finish throw.
- [ ] Invalid id/model/name/hours/rate rejected at construction.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — who owns availability?</summary>

The bike. `Rental.start()` *tells* the bike; it never sets a flag on
it. If rental code writes bike fields directly, ownership is wrong.
</details>

<details>
<summary>Hint 2 — pricing is a collaborator</summary>

Rates "may change over time" is the tell: charge calculation belongs
behind a `RatePolicy` contract, injected at construction (Lesson 04).
</details>

<details>
<summary>Hint 3 — rental lifecycle</summary>

open → started (bike out) → finished (bike back, charge returned).
Each transition has a refusal: finish twice, restart after finish.
</details>

<details>
<summary>Hint 4 — hours are whole</summary>

"for a whole number of hours" is an invariant sentence hiding in the
requirements — `Number.isInteger(hours) && hours > 0`.
</details>

## Suggested tests

- Behavior to prove: delegate charge; start/finish bike collaboration;
  lifecycle refusals.
- Edge cases: blank id/model/name; 0/negative/fractional/NaN hours;
  invalid rates; null bike/policy via cast.

## Reflection

- Which nouns did you demote (actor/value), and what won each case?
- Where does a rate *change* land in your design — new policy,
  new rental, or edited rental? What does that say about the boundary?
- What requirement would force a real `Customer` object into existence?

## Reference solution

Always provided: [Bike Rental reference solution](../../../../solutions/01-object-oriented-design/01-object-oriented-thinking/01-bike-rental/README.md)
— `solutions/01-object-oriented-design/01-object-oriented-thinking/01-bike-rental/`
with its own `package.json`, `src/bike.ts`, `src/rate-policy.ts`,
`src/rental.ts`, and `tests/bike-rental.test.ts` (20 tests passing,
typecheck clean).
