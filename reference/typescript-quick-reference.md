# TypeScript Quick Reference

Small reminders for the language features used in this repository. This is a syntax aid, not a design guide. If a language feature hides the concept being taught, do not use it.

## Types and contracts

| Feature | Syntax | Use it when | Avoid it when |
|---|---|---|---|
| Class | `export class Order { }` | You need state plus behavior | The type is only a small value |
| Interface | `export interface Payment { pay(amount: number): boolean }` | You need a contract with no shared state | Implementations share real state or a fixed workflow |
| Abstract class | `export abstract class Converter { }` | You need shared state or a fixed workflow skeleton | Only a capability contract is shared |
| Readonly object type | `export type Money = { readonly amount: number; readonly currency: string }` | An immutable value with value equality | The object has identity or a lifecycle |
| Enum | `export enum OrderStatus { New, Paid }` | A small closed set of named values | The set changes often or carries behavior |
| Static members | `static createdCount = 0` | State that truly belongs to the class | Hiding shared global state or dependencies |

## Members

```typescript
export class Order {
  // Private by default: a # field is enforced at run time, not only by the compiler.
  #lines: OrderLine[] = [];

  public readonly id: string; // identity, set once

  constructor(id: string) {
    this.id = id;
  }

  public get lines(): readonly OrderLine[] {
    return this.#lines; // expose a read-only view
  }

  public add(line: OrderLine): void {
    this.#lines.push(line);
  }

  public total(): number {
    return this.#lines.reduce((sum, line) => sum + line.price, 0);
  }
}

export class DiscountOrder extends Order {
  public override total(): number {
    return super.total() * 0.9;
  }
}
```

## Access modifiers

| Modifier | Meaning |
|---|---|
| *(none)* | `public` — the default in TypeScript. |
| `private` | TypeScript-checked privacy inside the class. Erased at compile time — no run-time protection. |
| `protected` | Class and subclasses. Use sparingly; it widens the subclass contract. |
| `#name` | ECMAScript private field/method. Enforced at run time. |
| `readonly` | Cannot be reassigned after construction (compiler-checked). |
| `static` | Belongs to the class itself, shared by all instances. |

## Polymorphism reminders

- `abstract` members on the base class force subclasses to implement them (`override` marks the implementation).
- A subtype value can be used wherever the base type is expected. A subtype must be usable everywhere its base type is expected (Liskov Substitution).

## Nullable and invariants

```typescript
export class Customer {
  public readonly name: string; // non-null: must be set by the constructor
  public note?: string; // intentionally optional

  constructor(name: string) {
    if (name.trim().length === 0) {
      throw new Error("Name must not be blank.");
    }
    this.name = name.trim();
  }
}
```

- With `"strict": true`, `string` does not include `null` or `undefined`; optional members need `?`.
- Validate in the constructor and in methods that change state, so invalid objects cannot exist.
- Guard numbers with `Number.isFinite(...)`: `NaN < 0` is `false`, so plain comparisons let invalid numbers through.
- Prefer `readonly OrderLine[]` over exposing a mutable array.

## Modern TypeScript used in this repository

| Feature | Notes |
|---|---|
| `#private` fields | Run-time privacy for state that only methods may change |
| Getters | Read-only public views over private state (`get balance()`) |
| `readonly` properties and arrays | Set-once identity; read-only views of collections |
| `override` | Marks intentional overrides of base-class members |
| Pattern matching | Useful for state transitions; introduce only after the concept is clear |

Toolchain recorded in this repository: **Node.js + npm, TypeScript (strict), Vitest** — see [ADR-004](../docs/design-decisions/ADR-004-typescript-toolchain.md). Keep examples framework-free unless the lesson is about a boundary.

## Related

- [TypeScript learning guidelines](../docs/overview/typescript-guidelines.md)
- [OOP Foundations](../learning-path/00-oop-foundations/README.md)
- [LSP and ISP quick reference](./design-principles/solid.md)
