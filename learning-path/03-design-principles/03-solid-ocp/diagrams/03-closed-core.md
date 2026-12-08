# Diagram 03 — Switch Centre vs. Closed Core (Flowchart)

**Question this diagram answers:** when a new promotion kind arrives,
what exactly must be edited under each mechanism? Read both halves;
each caption names the edit list.

**Type-switch centre: every new kind edits the calculator.**

```mermaid
flowchart TB
    Switch["calculatePricing(code)"]
    Percent["if code == SAVE10<br/>10% branch"]
    Fixed["else if code == FLAT5<br/>fixed branch"]
    Bogo["else if code == BOGO<br/>new branch edited in"]
    Callers["every caller passing codes"]
    Percent --> Switch
    Fixed --> Switch
    Bogo --> Switch
    Switch --> Callers
```

Caption: adding BOGO edits the centre (new branch), its tests, and
every caller that must now know the new code exists. The change radius
is the whole file plus its callers.

**Closed core: new kind = new class, assembled elsewhere.**

```mermaid
flowchart TB
    Engine["PricingEngine<br/>validate, sequence, cap, total"]
    Contract["Promotion<br/>discountFor(lines, running)"]
    Kinds["Percentage / Fixed /<br/>BuyOneGetOne / next kind"]
    Assembly["assembly site<br/>passes the new policy in"]
    Kinds --> Contract
    Contract --> Engine
    Assembly --> Engine
```

Caption: the engine box never edits when kinds arrive — only the
assembly list grows. Existing tests for old kinds keep passing
untouched because the code they test was never opened.

**Back to the lesson:** [Lesson §2 — open/closed, precisely](../README.md#2-concept-explanation).
