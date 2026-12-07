# DDD Building Blocks

| Block | What it is | TypeScript hint | Common mistake |
|---|---|---|---|
| Entity | Has identity that persists through change | `Guid Id`, equality by id | Comparing entities field by field |
| Value Object | Described only by its values | `record struct Money(decimal Amount, string Currency)` | Giving it an id or mutating it after creation |
| Domain Service | Behavior that does not belong to one entity | Stateless class with a domain-meaningful name | Turning it into a utility bag |
| Invariant | A rule that must always hold | Validated in constructor and state-changing methods | Enforcing it only in the UI |
| Aggregate | Cluster treated as one consistency unit | One root class, private children | Making every related object a root |
| Aggregate Root | The only entry point into an aggregate | Public methods on the root; children internal | Letting callers modify children directly |
| Bounded Context | A boundary where a model and its language apply | Separate namespace/project per context | One "Customer" class shared by every subsystem |
| Ubiquitous Language | Business words used in code, docs, and conversation | Names like `Reservation`, `Seat`, `Fare` | Translating business terms into generic technical names |
| Repository | Contract for loading/saving an aggregate | `interface IOrderRepository` in the domain layer | Exposing `IQueryable<T>` to callers |
| Application Service | Coordinates a use case | Calls repository, domain objects, then infrastructure | Putting business rules here |
| Domain Event | Something meaningful that already happened | Immutable record named in past tense | Using events for simple internal method calls |

## Entity vs Value Object

Ask: **do two objects with identical values mean the same thing?**

- Two addresses with the same street and city are the same address → Value Object.
- Two customers with the same name are different people → Entity.

## Aggregate boundary check

Change one object inside the boundary → must everything inside be consistent in one transaction? If yes, keep it in one aggregate. If no, split the boundary and accept eventual consistency.

## Related

- [DDD building blocks lesson](../../learning-path/06-domain-modeling-and-ddd/04-ddd-building-blocks/README.md)
- [Domain concepts](../../learning-path/06-domain-modeling-and-ddd/02-domain-concepts/README.md)
