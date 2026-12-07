# GRASP Quick Reference

GRASP is a set of **responsibility-assignment guidelines**. It helps you answer "which object should do this?" It does not produce code by itself.

| Principle | Question it answers | Typical result |
|---|---|---|
| Information Expert | Who has the information needed to do this? | Put the behavior near the data it uses. |
| Creator | Who should create this object? | The object that holds or closely uses it, if creation is not complex. |
| Controller | Who handles a system-level input event? | A small application/service object, not the UI and not the domain entity. |
| Low Coupling | How much does this choice make classes depend on each other? | Prefer the option that limits ripple effects. |
| High Cohesion | Do the responsibilities of this class belong together? | Split classes whose methods serve unrelated goals. |
| Polymorphism | How do we handle variation without conditionals? | Define a contract and let implementations vary. |
| Pure Fabrication | No domain object fits — what now? | Introduce a helper class with a clear responsibility, not a "Manager" dump. |
| Indirection | Two objects are too tightly linked — what now? | Add an intermediary or contract between them. |
| Protected Variations | How do we shield the rest of the system from change? | Place a stable boundary around the likely variation point. |

## Common traps

- Treating "Pure Fabrication" as permission to create classes for everything. It should still have one clear responsibility.
- Using "Controller" to justify a God Object that does all the work.
- Applying all nine at once. Use the one that names the actual pressure.

## Worked example

A `ShoppingCart` calculates its total. The cart owns the lines, so **Information Expert** says the cart calculates. Price rules for a product belong to the product or a pricing service, not the cart. If payment providers vary, **Protected Variations** suggests a `IPaymentProvider` boundary.

## Related

- [GRASP lesson](../../learning-path/03-design-principles/01-grasp/README.md)
- [SOLID](./solid.md)
- [Cohesion and coupling](../../learning-path/01-object-oriented-design/03-cohesion-and-coupling/README.md)
