# Code Smells and Refactorings

A smell is a **signal to investigate**, not a rule to obey blindly. Refactoring means changing structure without changing behavior.

| Smell | Likely refactorings |
|---|---|
| Long Method | Extract Method; introduce a parameter object |
| Large Class / God Object | Extract Class; move responsibilities by cohesion |
| Duplicate Code | Extract Method; Extract Class; only when the rule is truly the same |
| Feature Envy | Move Method toward the data it uses most |
| Primitive Obsession | Replace value with a Value Object or strongly typed id |
| Long Parameter List | Introduce Parameter Object; preserve object cohesion |
| Message Chains | Tell Don't Ask; Hide Delegate; add a meaningful query |
| Inappropriate Intimacy | Move Method/Field; reduce visibility |
| Divergent Change | Split the class by reason to change |
| Shotgun Surgery | Move behavior together; consolidate the change point |
| Speculative Generality | Remove unused abstraction, parameter, or hook |
| Conditional complexity on a type code | Replace Conditional with Polymorphism; Strategy or State |
| Refused Bequest | Replace inheritance with composition |
| Temporary Field | Extract Class to hold the field and its behavior |

## Process

1. Make the smell visible with a test.
2. Change one structural thing at a time.
3. Run the tests after each small step.
4. Commit when behavior is unchanged and the design reads better.

## Rule of three

Two similar pieces of code can be coincidence. Three is a stronger signal that an abstraction is real.

## Related

- [Code smells lesson](../../learning-path/08-testing-refactoring-and-quality/05-code-smells/README.md)
- [Refactoring techniques](../../learning-path/08-testing-refactoring-and-quality/06-refactoring-techniques/README.md)
