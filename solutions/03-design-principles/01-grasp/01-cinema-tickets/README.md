# Reference Solution: Cinema Tickets

Complete solution for the [Cinema Tickets exercise](../../../../learning-path/03-design-principles/01-grasp/exercises/01-cinema-tickets.md)
from [Stage 3, Lesson 01 — GRASP](../../../../learning-path/03-design-principles/01-grasp/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **12 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/ticket.ts` | Fact object: validated code/category/price |
| `src/screening.ts` | Expert (prices, seats left) + Creator (sells tickets, capacity-guarded) |
| `src/ticket-code-generator.ts` | Pure Fabrication: sequential T-0001… codes |
| `src/payment-provider.ts` | Protected Variation: Card/Cash behind one contract |
| `src/ticket-repository.ts` | Indirection: in-memory store behind a contract |
| `src/ticket-booking-service.ts` | Controller: validate → price → capacity → charge → sell/save |
| `tests/cinema-tickets.test.ts` | Per-assignment proofs incl. no-charge-on-full fail-fast |

## GRASP assignments

| Job | Owner | Question |
|---|---|---|
| Category prices, seats left | `Screening` | Information Expert |
| Ticket creation | `Screening.sellTicket` | Creator (capacity owner) |
| Buy-tickets workflow | `TicketBookingService` | Controller |
| Payment variation | `PaymentProvider` Card/Cash | Protected Variations + Polymorphism |
| Code issuance | `SequentialTicketCodeGenerator` | Pure Fabrication |
| Ticket storage reach | `TicketRepository` | Indirection |

## Alternatives rejected

- **Box-office god method** — every assignment question unanswered in one place.
- **Service computing prices/capacity itself** — Expert theft: screening
  state decides, service sequences.
- **Hard-coded gateway/concrete repository in the service** — tight
  coupling exactly where variation is certain.

## Honest limits

Seats are counts, not layouts; refunds/exchanges would add lifecycle
behavior to tickets/screening deliberately, not to the controller.
