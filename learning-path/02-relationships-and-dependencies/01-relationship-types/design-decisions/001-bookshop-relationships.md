# Design Decision 001: Bookshop Relationship Classification for Stage 2 Lesson 01

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 2 Lesson 01 must teach the relationship taxonomy (generalization,
realization, composition, aggregation, association, dependency) with
lifecycle-disciplined examples, not just UML symbols. One coherent model
(bookshop) containing all link kinds lets learners run the deletion test
per link: delete the left box, observe the right.

## Decision

- **Aggregation** catalog–book: catalog holds shared, independent books
  (`BookshopCatalog` realizing the `BookStore` contract); removal returns
  the living book for reuse elsewhere;
- **Composition** order–line: lines are an internal type created only by
  `Order.addLine`, handed out as snapshots, destroyed with the order;
- **Association** customer–order (bidirectional, 1 ↔ 0..*): maintained
  solely through `Customer.placeOrder` / `Order.attachCustomer`
  (idempotent, steal-proof);
- **Dependency** generator–formatter: per-call parameter, no held field,
  stateless generator interchangeable across formatters.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Anonymous associations for all links | Lifecycle guesses become bugs (orphaned lines, killed shared books) |
| Composition for catalog–book | Claims exclusive ownership; shared cataloguing becomes impossible |
| Held formatter field on the generator | Permanent coupling for a per-call need; swaps need mutation |

## Consequences

- **Gains:** each link's promise is testable (removal survival, snapshot
  isolation, link consistency, per-call swap); diagrams can be drawn
  honestly with multiplicities.
- **Costs / limits:** bidirectional association carries upkeep code;
  classification discipline is required at every new link (Lesson 02
  extends this to cardinality/lifecycle rules in storage).
- **Follow-ups:** Lesson 02 (Cardinality & Lifecycle) formalizes the
  multiplicity/lifecycle rules sketched here; Stage 6 revisits them as
  aggregate boundaries in DDD.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/bookshop/README.md](../examples/bookshop/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
