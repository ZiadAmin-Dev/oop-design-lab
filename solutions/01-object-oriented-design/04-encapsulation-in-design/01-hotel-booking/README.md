# Reference Solution: Hotel Booking

Complete solution for the [Hotel Booking exercise](../../../../learning-path/01-object-oriented-design/04-encapsulation-in-design/exercises/01-hotel-booking.md)
from [Stage 1, Lesson 04 — Encapsulation in Design](../../../../learning-path/01-object-oriented-design/04-encapsulation-in-design/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **11 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/hotel-booking.ts` | `HotelBooking`: lifecycle + fee/total rules owned by the booking |
| `src/booking-service.ts` | Registry + teller (register/confirm/checkIn/complete/cancel by reference) |
| `tests/hotel-booking.test.ts` | Lifecycle, fee, refusal, and no-setter proofs |

## How each rule is owned

| House rule | Owner | Enforcement |
|---|---|---|
| Confirm before check-in; complete only after check-in | `HotelBooking` | `#requireStatus` guards throw before mutation |
| Pending cancel free; confirmed cancel 20% | `HotelBooking.cancel()` | Fee computed and stored by the booking; service returns it verbatim |
| Refuse cancel after check-in | `HotelBooking` | State check precedes any fee/status change |
| Total = rate × nights | `HotelBooking.total` getter | Computed, never stored or settable |
| Unique references | `BookingService.registerBooking` | Creator-side duplicate rejection |

## Alternatives rejected

- **Anemic booking record + desk-side fee/status logic** — rules copied
  per caller; invalid states (confirmed-and-cancelled hybrids) representable.
- **Fee computed in the service** — the 20% rule would live away from the
  state it reads; changing policy means hunting service code.
- **Public setters for status/rate** — bypasses every lifecycle rule;
  `#private` state + guarded behaviors close all doors (cast-assignment
  test proves run-time enforcement).

## Honest limits

Nights are whole-day counts (no calendars/timezones), fees are a single
flat percentage, and there is no payment capture — each is a future
collaborator/policy boundary, deliberately not fused into the booking.
