# Domain Modeling Checklist

Use this when starting a new case study or a domain-heavy lesson. Do not skip the first steps; they prevent premature classes.

## 1. Understand the problem

- [ ] Restate the requirement in one paragraph without solution words.
- [ ] List actors and their goals.
- [ ] List functional and non-functional requirements separately.
- [ ] Mark anything ambiguous as a question to ask, not an assumption to hide.

## 2. Find the vocabulary

- [ ] Collect nouns used by the business.
- [ ] Collect verbs that describe actions on those nouns.
- [ ] Agree on one name per concept and use it in code.
- [ ] Note synonyms that must not become separate classes.

## 3. Identify use cases and flows

- [ ] Write the main success flow.
- [ ] Write at least one alternative flow.
- [ ] Write at least one failure flow.

## 4. Shape the model

- [ ] For each concept, decide: Entity, Value Object, Domain Service, or not part of the model.
- [ ] Give entities identity; give value objects value equality.
- [ ] Write down invariants for each entity or aggregate.
- [ ] Place each behavior near the data it needs (Information Expert).
- [ ] Decide aggregate roots and consistency boundaries.
- [ ] List state transitions, if the object has a lifecycle.

## 5. Define boundaries

- [ ] List contracts needed by the use case.
- [ ] Mark which dependencies are infrastructure details.
- [ ] Keep domain rules independent of persistence and UI.
- [ ] Identify variation points that need a stable boundary.

## 6. Verify with tests

- [ ] Test invariants through the public API.
- [ ] Test invalid state is rejected.
- [ ] Test each important state transition.
- [ ] Test a change request without changing existing behavior.

## 7. Review

- [ ] Can every class explain its responsibility in one sentence?
- [ ] Is any rule enforced in two places?
- [ ] Did we add an abstraction without a real second variant?
- [ ] Did we call something a "Manager" where a domain name would be clearer?

## Related

- [Requirements analysis](../../learning-path/06-domain-modeling-and-ddd/01-requirements-analysis/README.md)
- [LLD design checklist](../lld-playbook/design-checklist.md)
