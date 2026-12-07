# Behavioral Patterns

Behavioral patterns manage **responsibility and communication** between objects.

| Pattern | Intent | Use when | Avoid when | TypeScript shape |
|---|---|---|---|---|
| Strategy | Swap an algorithm behind one contract | Several algorithms solve the same task | There is only one algorithm today and no requested variant | Interface plus concrete strategies; context holds one |
| Observer | Notify many objects when state changes | Several independent reactions to one event | Only one caller needs to know; direct call is clearer | Event or list of subscribers; explicit unsubscribe |
| State | Change behavior when internal state changes | A state machine with real transitions | A few booleans are enough | State interface; context delegates to current state |
| Command | Turn a request into an object | Undo/redo, queuing, or logging actions | A direct method call is sufficient | `ICommand` with `Execute()` |
| Chain of Responsibility | Pass a request along handlers | Several handlers may handle or reject it | Exactly one handler is known in advance | Linked handlers with a successor |
| Template Method | Fix a workflow skeleton, vary steps | The sequence is invariant and steps vary | Only the sequence varies, or steps vary independently | Abstract class with a non-virtual workflow method |
| Iterator | Traverse a collection without exposing it | Custom traversal or multiple traversal orders | `foreach` over a standard collection is enough | `IEnumerable<T>` / `IEnumerator<T>` |
| Mediator | Centralize many-to-many communication | Objects become tightly linked by cross-talk | Communication is simple and local | Mediator object holding collaborators |
| Visitor | Add operations to a stable object structure | The structure rarely changes but operations do | The structure changes often | `Accept(IVisitor)` on elements |

## Decisions to record

- **Strategy vs Template Method:** Strategy swaps the whole algorithm; Template Method fixes the skeleton and varies steps.
- **State vs Strategy:** State is about internal transitions; Strategy is about choosing an algorithm.
- **Observer vs Mediator:** Observer broadcasts events; Mediator coordinates a known group.
- **Chain vs Command:** Chain chooses a handler; Command packages a request for later execution.

## Lessons

- [Strategy](../../learning-path/05-design-patterns/behavioral/strategy/README.md)
- [Observer](../../learning-path/05-design-patterns/behavioral/observer/README.md)
- [State](../../learning-path/05-design-patterns/behavioral/state/README.md)
- [Command](../../learning-path/05-design-patterns/behavioral/command/README.md)
- [Chain of Responsibility](../../learning-path/05-design-patterns/behavioral/chain-of-responsibility/README.md)
- [Template Method](../../learning-path/05-design-patterns/behavioral/template-method/README.md)
- [Iterator](../../learning-path/05-design-patterns/behavioral/iterator/README.md)
- [Mediator](../../learning-path/05-design-patterns/behavioral/mediator/README.md)
- [Visitor](../../learning-path/05-design-patterns/behavioral/visitor/README.md)
