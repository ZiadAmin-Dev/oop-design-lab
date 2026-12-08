# Design Decision 001: Checkout GRASP Assignments for Stage 3 Lesson 01

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 3 Lesson 01 must teach all nine GRASP guidelines as assignment
*questions* with one runnable system where each decision is traceable
to a named principle — and where non-use of a principle (e.g. no
interface for Product) is also deliberate. Checkout fits: information
experts (order/product), creation (lines/orders), a system event
(place order), volatile variation (payment), technical fabrications
(ids, formatting, storage), and coupling/cohesion checks all appear.

## Decision

Assign responsibilities as follows, each with its deciding question:

- **Information Expert:** `Order` computes `subtotal` from lines it owns;
  `Product` owns price facts;
- **Creator:** `Order.addLine` creates/merges its contained lines;
  `PlaceOrderService.beginCheckout` creates orders via the id generator;
- **Controller:** `PlaceOrderService` sequences assert → charge →
  place → save → format and nothing else (no totals, storage, formats);
- **Protected Variations + Polymorphism:** `PaymentProvider` contract
  with Card/Cash implementations injected — provider change is assembly-only;
- **Pure Fabrication:** `OrderIdGenerator` (sequential ids) and
  `ReceiptFormatter` (presentation) own invented-but-single jobs;
- **Indirection:** `OrderRepository` contract between controller and storage;
- **Low Coupling / High Cohesion** applied as post-checks (contract-only
  arrows; one-sentence class descriptions), not extra classes.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| God checkout method (§1) | Every assignment question unanswered; changes ripple through charge/id/save/format together |
| Domain entities doing everything (Order charges + stores + formats) | Controller/Expert boundaries collapse; infrastructure welded to domain |
| Interface for Product “for polymorphism” | No variation axis exists — ceremony without pressure (evidence rule) |

## Consequences

- **Gains:** every responsibility has a named owner + question; fakes
  substitute for payment/repository/formatter in one test; failed
  charges leave orders open and unsaved (sequencing is observable).
- **Costs / limits:** more files/wiring than the god method; charge-
  before-place sequencing is a lab simplification (real payment sagas
  are Stage 10); Creator choices remain heuristics under conflict.
- **Follow-ups:** Lessons 02–04 formalize the outcomes (SRP/OCP, LSP/ISP,
  DIP); Stage 4 formalizes injection/assembly that this lab does by hand.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/checkout/README.md](../examples/checkout/README.md)
- Reference: [../../../../reference/design-principles/grasp.md](../../../../reference/design-principles/grasp.md)
