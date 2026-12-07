# Design Decision 001: Cafe Order Object Discovery for Stage 1 Lesson 01

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 1 Lesson 01 must teach object-oriented *thinking*: procedural vs.
behavior-oriented design, identifying objects from requirements,
responsibilities, and collaborators. The example must make the discovery
process visible — not just the final classes — and must be runnable so
every responsibility claim is testable. The cafe requirements (customer
builds an order; subtotal/discount/submit rules; receipt) provide nouns
that deliberately include actors, values, and external concerns as
filtering traps.

## Decision

Discover objects by filtering requirement nouns (actor / value /
external / domain object), assigning know/do/refuse responsibilities,
then collaborating:

- `Order` is the behavior-owning center: hidden lines, lifecycle
  (draft → submitted, refusals enforced), computed subtotal, and
  discount delegated to an injected `DiscountPolicy`;
- `MenuItem` is a small value object (validated name/price, no lifecycle);
- `ReceiptPrinter` is a presentation collaborator behind a contract —
  the order never formats output;
- the customer remains an actor (message sender), not a class: no
  customer state or rules exist in the requirements;
- names come from the domain's ubiquitous language (`subtotal`,
  `submit`, `MenuItem`).

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Procedural functions on an `OrderData` record (Lesson §1) | Rules live in callers' discipline; naked data; new operations edit the pile |
| God `CafeService` class | Procedural design in OO costume — every rule change edits the center |
| `Customer` domain object from the start | Speculative: no customer behavior in requirements (YAGNI); promote when a rule arrives |

## Consequences

- **Gains:** requirements language survives into code and tests;
  pricing/printing vary behind contracts; responsibilities are
  reviewable sentences; delegation is provable with recording fakes.
- **Costs / limits:** first-pass boundaries are hypotheses — change
  requests (Stage 1, Lesson 06) will stress them; static-free design
  here, unlike Stage 0 labs, trades the counter demo for purity of the
  discovery story.
- **Follow-ups:** Lesson 02 formalizes responsibility assignment and
  boundaries (God objects, SRP); GRASP's Information Expert names the
  "who should own this?" question used implicitly here.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/cafe-order/README.md](../examples/cafe-order/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
