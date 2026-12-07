# Exercise: Team Assignments

Apply Stage 2 Lesson 02 in a new domain. A complete reference solution
is always provided under
[`solutions/`](../../../../solutions/02-relationships-and-dependencies/02-cardinality-and-lifecycle/01-team-assignments/README.md)
— compare your cardinalities and tests against it.

## Roadmap location

- **Stage / topic:** 2 — Relationships & Dependencies / 02 Cardinality and Lifecycle
- **Prerequisites:** [Lesson 02 — Cardinality and Lifecycle](../README.md),
  [Lesson 01 — Relationship Types](../../01-relationship-types/README.md)
- **Reference pages:**
  [class diagram notation](../../../../reference/uml/class-diagrams.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — classify first, code second

Developers join project teams. A developer may serve on several
projects (with a role in each); a project has limited seats. People
rotate off projects and may later rejoin in a new role. HR needs both
read directions: “who is on Apollo?” and “what is Nadia on?”

## Requirements

Write the multiplicity sentences first, then implement with tests:

- `Developer(developerId, name)` and `Project(code, name, maxMembers)`:
  validated facts; project capacity positive whole;
- `Assignment(developer, project, role)`: the M:N link object —
  non-blank role; construction links both sides; lifecycle
  `assigned → removed` (terminal);
- `AssignmentService`: sole creator — duplicate active pair rejected,
  capacity (`maxMembers`) enforced before creation,
  `removeAssignment(developer, project)` by active pair,
  `membersOf(project)` / `projectsOf(developer)` over active links;
- removed assignments stay as history (`assignments` ≠ active views);
  re-assignment after removal creates a **new** assignment object.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No public setters for status; no service-side duplicate lists.
- Failed creations link neither side (assert it).

## Your tasks

1. Write the cardinality sentences (both ends, plus capacity bound).
2. Sides first: developer/project views + registration hooks.
3. Link object: facts, lifecycle, both-sides registration.
4. Service guards: duplicate → capacity → create; removal by pair.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Both M:N reads agree after every assign/remove.
- [ ] Duplicate active pair rejected; different pair/role-after-removal allowed as new object.
- [ ] Capacity enforced at the boundary; removal frees the slot.
- [ ] Removed assignments are terminal and remain only in history views.
- [ ] Invalid facts (blank ids/names/roles, bad capacities) rejected pre-linking.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — both reads, one link</summary>

`membersOf` and `projectsOf` are the same edges read from opposite
ends — if they can disagree, construction is not the single link home.
</details>

<details>
<summary>Hint 2 — active vs history</summary>

Filter `isActive` for capacity/uniqueness; keep full lists for
history views. Two getters, two honest questions.
</details>

<details>
<summary>Hint 3 — guards before construction</summary>

Duplicate and capacity checks run in the service before
`new Assignment(...)` — a refused assign must link neither side.
</details>

<details>
<summary>Hint 4 — removal is a transition</summary>

`remove()` changes status; it does not delete the object. Re-joining
is a new assignment, role and all.
</details>

## Suggested tests

- Behavior to prove: both-ways reads; capacity boundary; remove-and-return.
- Edge cases: duplicate pair, capacity exactly full, blank role,
  null parties, double removal.

## Reflection

- Which multiplicity did you draw but initially forget to enforce?
- Is your developer→projects navigation *evidenced* or speculative?
  What would unidirectional lose here?
- What fact would the link need next (assigned-on date? allocation %?)
  — when does it stop being a link and become its own aggregate?

## Reference solution

Always provided: [Team Assignments reference solution](../../../../solutions/02-relationships-and-dependencies/02-cardinality-and-lifecycle/01-team-assignments/README.md)
— `solutions/02-relationships-and-dependencies/02-cardinality-and-lifecycle/01-team-assignments/`
with its own `package.json`, `src/developer.ts`, `src/project.ts`,
`src/assignment.ts`, `src/assignment-service.ts`, and
`tests/team-assignments.test.ts` (8 tests passing, typecheck clean).
