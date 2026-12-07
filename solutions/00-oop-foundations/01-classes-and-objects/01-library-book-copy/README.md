# Reference Solution: Library Book Copy

Complete solution for the [Library Book Copy exercise](../../../../learning-path/00-oop-foundations/01-classes-and-objects/exercises/01-library-book-copy.md)
from [Lesson 01 — Classes and Objects](../../../../learning-path/00-oop-foundations/01-classes-and-objects/README.md).
This solution is always present for every exercise — see the
[solutions index](../../../README.md) for the rule and structure.

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **16 tests passed, 0 failed**, and
`tsc --noEmit` clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/book-copy.ts` | The `BookCopy` class |
| `tests/book-copy.test.ts` | Vitest tests proving every acceptance criterion |
| `package.json` / `package-lock.json` | This solution's own package — independent lab, pinned versions |
| `tsconfig.json` | Strict TypeScript settings |

## How each requirement is met

| Requirement | Design |
|---|---|
| Barcode is identity, exactly 5 digits | `readonly barcode`, validated by `/^[0-9]{5}$/` in the constructor |
| Title fixed, not blank | `readonly title`, trimmed, blank rejected in the constructor |
| Loan state with two behaviors only | `#checkedOut` runtime-private field; `checkOut()` / `returnCopy()` are the only ways to change it |
| Rejected transitions change nothing | Both guards throw *before* any assignment |
| Ask from outside, never set from outside | `get isCheckedOut()` with no setter — assignment throws `TypeError` at run time |
| No impossible initial state | No constructor parameter for loan state: every copy starts available |
| One static member | `static createdCount` — shared by the class, incremented only after successful validation |

**Required static critique:** a global creation counter like `createdCount`
is a bad idea in real library software because it is shared mutable state
that makes tests order-dependent, says nothing per-branch or per-title, and
is not safe under concurrent use — a catalogue or report should own real
inventory counts instead.

## Alternatives rejected

- **Public mutable `isCheckedOut` field** — any code could force any loan
  state, bypassing both guards; the class would be a data bag.
- **A status string field** (`status = "checkedOut"`) — strings invite
  typos (`"checkOut"`, `"Checked_Out"`) and invalid values; a private
  boolean behind two methods has exactly two reachable states here.
- **Static loan flag on the class** — would make *every* copy appear
  checked out together, recreating the mixed-up-accounts pain from the lesson.

## Honest limits

Due dates, fines, and *who borrowed the copy* are deliberately absent:
each is a hint that a different object (a loan, a member) is needed, which
is material for later stages — adding them to `BookCopy` now would overload
one class with responsibilities that are not loan state.
