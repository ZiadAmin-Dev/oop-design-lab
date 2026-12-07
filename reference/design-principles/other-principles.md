# Other Design Principles

Short notes on principles that appear often but are not part of GRASP or SOLID.

| Principle | Plain meaning | Use it when | Watch out for |
|---|---|---|---|
| Composition over Inheritance | Build behavior by combining objects, not by subclassing | The "is-a" relationship is weak or behavior varies independently | Inheritance is fine for a true behavioral subtype |
| Program to an Interface | Depend on a contract, not a concrete class | You need substitution or test isolation | An interface added for a single stable implementation |
| Principle of Least Knowledge (Law of Demeter) | Talk to close collaborators, not to their internals | You see chains like `order.Customer.Address.City` | Wrapping everything in pass-through methods |
| DRY — Don't Repeat Yourself | One rule has one representation in the system | The same business rule is encoded in several places | Removing accidental similarity that is really different behavior |
| KISS — Keep It Simple | Choose the simplest design that satisfies current requirements | Two designs solve the same problem | Using "simple" to avoid a necessary boundary |
| YAGNI — You Aren't Gonna Need It | Do not build for hypothetical future requirements | A feature is "probably useful later" | Ignoring a change that is already requested and known |
| Separation of Concerns | Split code by reason to change | UI, rules, and infrastructure are mixed | Splitting so much that a simple flow spans many files |
| Principle of Least Surprise | A member should behave as its name suggests | A method name hides a side effect | Renaming instead of fixing misleading behavior |

## How these principles interact

- **DRY vs KISS:** extracting shared code adds indirection. Extract only when the duplication represents the same rule.
- **YAGNI vs OCP:** do not create an extension point for a variant that does not exist; do create one when a second variant is requested.
- **Least Knowledge vs Indirection:** hiding a chain can require pass-through methods. Sometimes a better boundary removes the chain instead.
- **Composition over Inheritance vs Program to an Interface:** they solve different problems. Composition manages variation; an interface provides substitutability.

## Related

- [Additional principles lesson](../../learning-path/03-design-principles/05-additional-principles/README.md)
- [Composition](../../learning-path/00-oop-foundations/05-composition/README.md), [Delegation](../../learning-path/00-oop-foundations/06-delegation/README.md)
