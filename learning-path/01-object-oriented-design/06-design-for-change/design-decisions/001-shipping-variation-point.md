# Design Decision 001: Shipping Variation Point for Stage 1 Lesson 06

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 1 Lesson 06 must teach design for change measurably: stable core
vs. volatile edges, variation points, open/closed extension, and the
opposing discipline against premature abstraction. Shipping quotes fit:
rates, surcharges, and carriers are documented-volatile; parcel
validation and cheapest-first presentation are stable. The lesson also
needs an honest counterweight — evidence rules for *not* abstracting.

## Decision

- One variation point: `ShippingRatePolicy` (`optionName`, `priceFor`),
  implemented by `StandardShippingPolicy` and `ExpressShippingPolicy`
  with validated rates/multiplier each;
- `QuoteService` is the stable core: defensively-copied injected
  policies (non-empty, null-free), parcel validation before delegation,
  quotes collected and sorted cheapest-first, `cheapestQuote` derived;
- new carriers join as new implementations passed at assembly —
  proven in tests by an object-literal policy with zero service edits;
- deliberately no config tables, registries, or plugin machinery:
  volatility is evidenced at the policy level only.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Flag-based calculator function | Axes fuse into parameters/branches; partner carriers don't fit; every change edits the center |
| Config/data-driven rate tables | Freezes the variation shape in data; new carrier kinds still need code; loses type safety |
| Carrier plugin SDK/framework | Speculative generality: no evidenced external plugin authors; highest cost, wrong guesses frozen |

## Consequences

- **Gains:** rate/carrier changes land in exactly one new/changed class;
  core tests never need carrier machinery; the fake-policy test makes
  openness a proven property, not a claim.
- **Costs / limits:** contract design is load-bearing (a wrong
  `priceFor` signature would force a redesign); dispatch indirection
  is real but bounded to two methods.
- **Follow-ups:** Stage 3 names the principles (OCP, DIP, Protected
  Variations); Stage 4 formalizes assembly (Composition Root); the
  exercise repeats the pattern for discount promotions.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/shipping-quotes/README.md](../examples/shipping-quotes/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
