# Exercise: Report Exporters

Apply Stage 3 Lesson 03 (OCP) in a new domain. A complete reference
solution is always provided under
[`solutions/`](../../../../solutions/03-design-principles/03-solid-ocp/01-report-exporters/README.md)
— compare your seam and tests against it.

## Roadmap location

- **Stage / topic:** 3 — Design Principles / 03 OCP (Open/Closed)
- **Prerequisites:** [Lesson 03 — OCP](../README.md),
  [Lesson 02 — SRP](../../02-solid-srp/README.md)
- **Reference pages:**
  [SOLID](../../../../reference/design-principles/solid.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — formats arrive one at a time

Reports start as CSV. Then JSON. Then a Markdown table for docs.
Next quarter: “pipe-separated for the legacy tool.” Every format
currently means editing the one `exportReport(format, rows)` switch —
and its tests — again.

## Requirements

Put formats behind one variation point (plus tests):

- `TextExporter` contract: `formatName()` + `exportRows(rows)`;
- implementations: `CsvExporter` (comma rows), `JsonExporter`
  (JSON arrays), `MarkdownExporter` (header + `---` separator + body);
- `ExportService(exporters)`: closed core — non-empty, null-free,
  duplicate-format-free registration (copied list);
  `exportAs(format, rows)` validates rows non-empty *before*
  delegating, looks up by case-insensitive format name, passes
  defensive row copies, throws for unknown formats;
- a new format must be addable with **zero `ExportService` edits** —
  proved in tests with a literal fake exporter.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No format switches or format-name strings inside the service beyond
  lookup-by-contract-name.
- Row mutation by an exporter must not reach the caller's rows.

## Your tasks

1. Simulate the switch version on paper; count edits per new format.
2. Contract + three exporters (each output asserted exactly).
3. Closed service: registration guards, lookup, copy-in delegation.
4. Fake-exporter openness test + unknown-format refusal test.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] CSV/JSON/Markdown outputs exact for the shared fixture.
- [ ] Unknown format refused before any exporter runs.
- [ ] Empty rows refused before delegation (fake log empty).
- [ ] Fake exporter joins with zero service edits.
- [ ] Caller rows immune to exporter mutation (copy proof).
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — rows are the contract payload</summary>

Exporters receive row detail, not a pre-rendered string — each format
renders differently from the same rows, like BOGO needing lines.
</details>

<details>
<summary>Hint 2 — lookup by name()</summary>

The service asks each exporter its `formatName()` — the kind list
lives in assembly, never as branches in the core.
</details>

<details>
<summary>Hint 3 — copy before delegating</summary>

Deep-copy rows (`map(row => [...row])`) at the seam: exporters are
untrusted writers of strings, not owners of caller data.
</details>

<details>
<summary>Hint 4 — duplicates refused at assembly</summary>

Two exporters claiming "csv" is an assembly-time error — check
normalized names in the constructor, not at export time.
</details>

## Suggested tests

- Behavior to prove: each format's exact output; case-insensitive lookup.
- Edge cases: unknown format, empty rows, duplicate registration,
  mutating exporter, null entries.

## Reflection

- Which format would break a narrower contract (e.g. pre-joined strings)?
- Count edits for "pipes format arrives": switch vs. your design.
- When would a format *registry file* beat constructor assembly —
  and what evidence would you demand first?

## Reference solution

Always provided: [Report Exporters reference solution](../../../../solutions/03-design-principles/03-solid-ocp/01-report-exporters/README.md)
— `solutions/03-design-principles/03-solid-ocp/01-report-exporters/`
with its own `package.json`, `src/exporter.ts`, `src/export-service.ts`,
and `tests/report-exporters.test.ts` (9 tests passing, typecheck clean).
