# Design Decision 001: Pricing OCP Seam for Stage 3 Lesson 03

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 3 Lesson 03 (OCP, alone) must teach open/closed as an *edit-count
discipline*: conditional-logic smells at centres, extension seams at
evidenced variation axes, and contract width as the extensibility
decision — runnable, with openness provable by adding a kind. Promotions
fit: kinds arrive sequentially (percent, fixed, BOGO), each stressing
the contract differently, while validation/sequencing/capping stay stable.

## Decision

- One seam: `Promotion.discountFor(lines, runningSubtotal)`, deliberately
  line-aware because BOGO-class kinds cannot be expressed from subtotal;
- implementations (`PercentagePromotion`, `FixedAmountPromotion`,
  `BuyOneGetOneFreePromotion`) own their rates/guards;
- `PricingEngine` is the closed core: validates lines before delegating,
  applies promotions sequentially to a running subtotal, caps each
  discount at `[0, running]`, omits zeros, returns a full breakdown;
- new kinds arrive as new implementations passed at assembly — proven
  in tests by a greedy fake and a loyal-half fake with zero engine edits.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Central promo-code switch | Every kind edits the centre and its callers; regression radius grows per kind |
| Subtotal-only contract | Freezes out line-detail kinds (BOGO) — seam too narrow for the axis |
| Config-table promotion engine | Variation shape frozen in data; new mechanics still need code; loses type checking |

## Consequences

- **Gains:** kind additions are additive; engine invariants (non-negative
  total, validation-first) hold for future kinds automatically; stacking
  semantics are explicit and tested.
- **Costs / limits:** contract width is a bet — too narrow breaks future
  kinds, too wide re-couples; exclusivity/next-best selection would be a
  deliberate core redesign, not a new kind.
- **Follow-ups:** LSP (next lesson) grades whether implementations honor
  this contract's promises; Stage 4 formalizes assembly/injection.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/pricing-engine/README.md](../examples/pricing-engine/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
