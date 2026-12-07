# ADR-003: English-Only Documentation

- Status: Accepted
- Date: 2026-12-07

## Context

The repository began with mixed Arabic and English documentation. A long-term reference used on GitHub needs one consistent language so that pages remain searchable, linkable, and easy to maintain. Technical terms and API names are already English.

## Decision

- Write all Markdown documentation, lesson explanations, comments, exercises, and design records in simple English.
- Keep standard technical terms in English, for example `abstract class`, `Aggregate Root`, and `Dependency Inversion`.
- Do not add Arabic text to repository files. This includes `AGENTS.md`, `README.md`, templates, and lesson notes.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Bilingual pages | Doubles maintenance and invites drift between versions. |
| Arabic teaching explanations | Conflicts with the direction of this repository and its GitHub audience. |

## Consequences

- One consistent, searchable language across the whole repository.
- Learners read technical English from the beginning.
- Existing pages were translated when this decision was made; new pages must follow it.
