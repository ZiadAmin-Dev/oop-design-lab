# LLD Design Checklist

Work top to bottom. Do not jump to classes before the first four steps.

## 1. Understand requirements

- [ ] Restate the problem without solution words.
- [ ] Separate functional from non-functional requirements.
- [ ] Agree on a bounded scope; note what is intentionally out of scope.
- [ ] List questions to ask about ambiguous rules.

## 2. Find use cases and actors

- [ ] Identify actors and their goals.
- [ ] Write main, alternative, and failure flows.
- [ ] Identify edge cases that change the design.

## 3. Build the vocabulary

- [ ] Collect domain nouns and verbs.
- [ ] Use one business name per concept in code and docs.
- [ ] Record definitions so synonyms do not become duplicate classes.

## 4. Identify objects and responsibilities

- [ ] Find entities, value objects, and domain services.
- [ ] Give each class a one-sentence responsibility (Information Expert).
- [ ] Look for God Objects and split by reason to change.
- [ ] Write the invariants for each object.

## 5. Define relationships and contracts

- [ ] Choose association, aggregation, composition, or dependency deliberately.
- [ ] Set multiplicity where it is a real rule.
- [ ] Decide direction; avoid bidirectional links unless needed.
- [ ] Write interfaces only where substitution or a boundary is real.

## 6. Model interactions

- [ ] Draw a class diagram for structure.
- [ ] Draw a sequence diagram for the main use case.
- [ ] Draw a state machine if an object has meaningful states.
- [ ] Check that invalid transitions are visible and rejected.

## 7. Implement and test

- [ ] Implement the smallest end-to-end slice.
- [ ] Test behavior through public APIs.
- [ ] Test invariants and edge cases.
- [ ] Keep infrastructure outside the domain.

## 8. Review trade-offs

- [ ] What did you reject, and why?
- [ ] Which abstraction was added before it was needed?
- [ ] Which class changes when a rule changes?
- [ ] Could a subtype safely replace its base type?

## 9. Handle a change request

- [ ] Add one new requirement.
- [ ] Predict which classes should change.
- [ ] Refactor without breaking existing behavior.
- [ ] Record the decision and the new trade-off.

## Completion standard

A case study is complete when you can explain the motivation, implement it in TypeScript, test it, say when the design would not fit, and review the trade-offs. Reading is not completion.

## Related

- [Case study template](../../docs/templates/case-study-template.md)
- [Design review template](../../docs/templates/design-review-template.md)
