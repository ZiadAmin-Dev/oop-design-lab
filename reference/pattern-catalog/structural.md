# Structural Patterns

Structural patterns arrange classes and objects so that responsibilities compose cleanly.

| Pattern | Intent | Use when | Avoid when | TypeScript shape |
|---|---|---|---|---|
| Adapter | Make an incompatible interface usable | An existing API has the needed behavior but a different contract | You control the API and can change it directly | Wrapper class implementing the target interface |
| Decorator | Add behavior by wrapping an object | Optional features combine in different ways | One fixed variation, or feature order matters in complex ways | Shared interface; wrapper holds inner instance |
| Facade | Give a simple entry point to a subsystem | Clients need a small API over many steps | The wrapper becomes a God Object doing real work | Class with a few methods delegating to collaborators |
| Composite | Treat single objects and groups uniformly | A tree of parts and groups shares behavior | A flat list with no hierarchy | Component interface; leaf and composite implementations |
| Proxy | Stand in for another object to control access | Lazy loading, access control, or logging at a boundary | The wrapper adds no control | Same interface as the real subject |
| Bridge | Separate abstraction from implementation | Two independent dimensions vary | Only one dimension varies | Abstraction holds an implementer interface |
| Flyweight | Share state shared by many objects | Many similar objects with large repeated data | Object count is small or state is mostly unique | Immutable shared part plus per-object extrinsic state |

## Decisions to record

- **Adapter vs Facade:** Adapter changes a contract for one client; Facade simplifies a whole subsystem.
- **Decorator vs inheritance:** Decorator combines features at runtime; inheritance fixes them at compile time.
- **Composite vs simple collection:** use Composite only when leaf and group behavior is genuinely the same.
- **Proxy vs Decorator:** Proxy controls access; Decorator adds behavior.

## Lessons

- [Adapter](../../learning-path/05-design-patterns/structural/adapter/README.md)
- [Decorator](../../learning-path/05-design-patterns/structural/decorator/README.md)
- [Facade](../../learning-path/05-design-patterns/structural/facade/README.md)
- [Composite](../../learning-path/05-design-patterns/structural/composite/README.md)
- [Proxy](../../learning-path/05-design-patterns/structural/proxy/README.md)
- [Bridge](../../learning-path/05-design-patterns/structural/bridge/README.md)
- [Flyweight](../../learning-path/05-design-patterns/structural/flyweight/README.md)
