# ADR-002: Independent Labs Instead of One Mega-Solution

- Status: Accepted
- Date: 2026-12-07

## Context

This repository is a curriculum, not a single product. Lessons deliberately use different domains so that a concept is not confused with one application. A single root solution would make unrelated examples depend on each other and would encourage shared code that hides the design lesson.

## Decision

- Each example and case study gets its own small project, or its own pair of implementation and test projects.
- Do not create a root solution that contains every lab.
- Related projects may be grouped into a sub-solution only when they truly form one exercise.
- Share documentation and conventions, not code.
- Some duplication between labs is acceptable when it keeps each example self-contained.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| One solution for all labs | Couples unrelated lessons and makes builds slower and noisier. |
| One shared core library | Adds abstraction before a real second use; hides the concept being taught. |
| One domain for every lesson | Forces artificial examples and misleads the learner about when a pattern applies. |

## Consequences

- More project files, but clear ownership and clean boundaries.
- A new lab can be added or removed without affecting the others.
- Reviewers must check each lab on its own.
