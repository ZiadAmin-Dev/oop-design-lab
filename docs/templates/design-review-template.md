# Design Review: [Feature / Lab]

## Responsibilities
Are responsibilities clear? Is any class doing unrelated work?

## Cohesion and coupling
What changes cause other classes to change?

## Encapsulation and invariants
Can invalid states be created from the public API?

## Dependencies and boundaries
Are dependencies pointing in sensible directions? Are abstractions meaningful?

## Substitutability
Can each implementation safely stand in for its contract/base type?

## Tests
Do tests focus on observable behavior? Are mocks hiding design problems?

## Simplicity
Is there premature abstraction, speculative generality, or unnecessary pattern usage?

## Alternatives and trade-offs
