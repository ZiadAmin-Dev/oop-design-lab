# Reference Solution: Workshop Booking

Complete solution for the [Workshop Booking exercise](../../../../learning-path/03-design-principles/07-additional-principles/exercises/01-workshop-booking.md)
from [Stage 3, Lesson 07 — Additional Principles](../../../../learning-path/03-design-principles/07-additional-principles/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **13 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/validation.ts` | One home for the shared guards (DRY) |
| `src/delivery-mode.ts` | `DeliveryMode` contract + room/online modes (composition) |
| `src/workshop.ts` | Facts + composed mode; one-hop `seatLimit()` / `placeLabel()` |
| `src/booking.ts` | One-hop answers; terminal cancel (least surprise) |
| `src/workshop-repository.ts` | Storage contract + in-memory implementation |
| `src/booking-notifier.ts` | Announcement contract + log implementation |
| `src/booking-service.ts` | Sequencing + seat-limit rule only (SoC); refusals before notify |
| `tests/workshop-booking.test.ts` | Mode honesty, limit/cancel rules, fake-collaborator proof |

## Principle map

| Principle | Where it earns its place here |
|---|---|
| Composition over Inheritance | `Workshop` holds a `DeliveryMode`; no `OnlineWorkshop` subclass |
| Program to an Interface | Service depends on repository/notifier contracts; literal fakes drive it |
| Least Knowledge | `booking.placeLabel()` — callers never chain to workshop/mode |
| DRY | One validation module for blank text and seat limits |
| KISS / YAGNI | No waitlist, pricing, certificates, reminders — named absences |
| Separation of Concerns | Terms, storage, telling, lifecycle, sequencing in separate homes |
| Least Surprise | Double-cancel throws; refused bookings announce nothing |

## Alternatives rejected

- **`OnlineWorkshop extends Workshop`** — delivery welded to identity;
  new modes reopen the hierarchy instead of composing in.
- **Service news up its repository/log** — storage choices edit the
  coordinator; tests drag the real in-memory plumbing.
- **Waitlist engine up front** — no requirement asks for it; the seat
  limit + cancel seams absorb a future waitlist as a new concern.

## Honest limits

Seat counts are in-memory teaching rules; no real calendar, payment, or
member accounts. A waitlist, when requested, slots behind the same
service seam as a new concern — it is excluded now on purpose, not
forgotten.
