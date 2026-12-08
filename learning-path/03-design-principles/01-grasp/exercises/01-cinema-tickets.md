# Exercise: Cinema Tickets

Apply Stage 3 Lesson 01 (GRASP) in a new domain. A complete reference
solution is always provided under
[`solutions/`](../../../../solutions/03-design-principles/01-grasp/01-cinema-tickets/README.md)
— compare your assignments and tests against it.

## Roadmap location

- **Stage / topic:** 3 — Design Principles / 01 GRASP
- **Prerequisites:** [Lesson 01 — GRASP](../README.md)
- **Reference pages:**
  [GRASP](../../../../reference/design-principles/grasp.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — assign first, code second

A cinema sells tickets per screening. Prices differ by category
(standard/premium), seats are finite, payment providers vary, ticket
codes must be unique, and sold tickets are inventoried for door checks.

First draft (to refuse): one `BoxOffice` method that computes prices,
charges a hard-coded card gateway, increments a counter field for
codes, stores tickets in its own array, and prints a stub — every
assignment question unanswered in one method.

## Requirements

For each responsibility below, name the GRASP question that assigns it
(in your notes), then implement with tests:

- `Ticket(code, category, price)`: validated fact object;
- `Screening(title, capacity)`: Information Expert for category prices
  and seats left; Creator of the tickets it sells (`sellTicket`
  capacity-guarded);
- `TicketCodeGenerator` contract + sequential implementation
  (Pure Fabrication);
- `PaymentProvider` contract + Card/Cash implementations
  (Protected Variations) — charge validated `> 0`;
- `TicketRepository` contract + in-memory implementation
  (Indirection) — duplicate codes rejected;
- `TicketBookingService(payment, codes, repository)` Controller:
  `buyTickets(screening, category, quantity, buyer)` sequencing
  validate → price-by-expert → capacity check → charge → sell+save
  per ticket; failures before charging create nothing.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No kind-switching in the service; no ticket creation outside Screening.
- Sequence must be fail-fast provable with recording fakes.

## Your tasks

1. Assignment table first: job → GRASP question → owner.
2. `Ticket` + `Screening` (expert prices, creator tickets, capacity).
3. Contracts: codes, payment (two impls), repository.
4. Controller sequencing; fake-everything test with asserted order.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Assignment table exists; each job names its deciding question.
- [ ] Screening refuses oversell; seats-left always consistent.
- [ ] Payment swapped (card/cash/fake) with zero service edits.
- [ ] Full screening refused *before* charging (fake log proves it).
- [ ] Codes unique via repo duplicate rejection; sequence T-0001…
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — prices belong to the screening</summary>

Ask the screening for a category price (Expert); the service
multiplies by quantity — it never knows the price table.
</details>

<details>
<summary>Hint 2 — creator sells</summary>

`screening.sellTicket(code, category)` creates the ticket inside the
capacity guard — one birthplace, one refusal site.
</details>

<details>
<summary>Hint 3 — charge after capacity</summary>

Capacity and quantity checks precede `charge(...)`: failures must
leave wallets and ticket lists untouched (assert both logs).
</details>

<details>
<summary>Hint 4 — fakes for all three contracts</summary>

Literal payment/code/repository doubles in tests prove the service
depends on promises, not classes.
</details>

## Suggested tests

- Behavior to prove: buy flow end-to-end; category pricing; seats math.
- Edge cases: full screening (no charge), quantity 0/NaN, unknown
  category strings via cast, duplicate ticket codes, null collaborators.

## Reflection

- Which GRASP question decided the *hardest* assignment for you?
- Where do Creator and Controller pull in opposite directions in your
  design? How did you settle it?
- Which principle did you deliberately *not* use, and why is that correct?

## Reference solution

Always provided: [Cinema Tickets reference solution](../../../../solutions/03-design-principles/01-grasp/01-cinema-tickets/README.md)
— `solutions/03-design-principles/01-grasp/01-cinema-tickets/`
with its own `package.json`, `src/ticket.ts`, `src/screening.ts`,
`src/ticket-code-generator.ts`, `src/payment-provider.ts`,
`src/ticket-repository.ts`, `src/ticket-booking-service.ts`, and
`tests/cinema-tickets.test.ts` (12 tests passing, typecheck clean).
