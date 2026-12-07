# Example: Enrollment — Cardinality and Lifecycle

A small, self-contained lab for
[Stage 2, Lesson 02 — Cardinality and Lifecycle](../../README.md).
Student ↔ Course M:N via an `Enrollment` link object with capacity,
uniqueness, term, optional grade, and drop lifecycle.

## Run it

From this folder (`examples/enrollment/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **11 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/student.ts` | M:N side: identity + copy-out enrollment views |
| `src/course.ts` | M:N side: capacity + active/history enrollment views |
| `src/enrollment.ts` | Link object: term, optional grade, enrolled→dropped lifecycle |
| `src/enrollment-service.ts` | Creator/guardian: capacity + uniqueness before creation |
| `tests/enrollment.test.ts` | Both-ways reads, capacity boundary, drop-and-return, grade optionality |

## What to notice, idea by idea

1. **Multiplicity is enforced, not drawn** — capacity and the
   one-active-per-triple rule live in the service, before creation.
2. **Link object earns its class** — term, grade (0..1), and lifecycle
   all live on `Enrollment`, nowhere else.
3. **Bidirectional consistency by construction** — `Enrollment`'s
   constructor registers on both sides; failed constructions link neither.
4. **History vs. activity** — `enrollments` keeps dropped history;
   `activeEnrollments` drives seats and reads.

## Try this before reading the tests

Predict, then run:

1. Capacity 2, two enrollments, third attempt — error wording? counts?
2. Drop then re-enroll same triple — same object or new one? history length?
3. Grade a dropped enrollment — refusal site?
4. A second course instance with the same code — related to the first? (Identity is by object; registries by id are a Stage 10 concern.)

## Honest limits of this lab

- Identity is by object instance (no global student registry);
  duplicate students with the same ID are a persistence concern.
- Capacity is per course object — shared catalogs are Lesson 01 territory.
- No waitlists/transfers — named as future variation, not built speculatively.
