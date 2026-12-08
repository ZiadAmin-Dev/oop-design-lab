# Reference Solution: Report Exporters

Complete solution for the [Report Exporters exercise](../../../../learning-path/03-design-principles/03-solid-ocp/exercises/01-report-exporters.md)
from [Stage 3, Lesson 03 — OCP](../../../../learning-path/03-design-principles/03-solid-ocp/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **9 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/exporter.ts` | `TextExporter` contract + Csv/Json/Markdown implementations |
| `src/export-service.ts` | Closed core: registration guards, lookup, copy-in delegation |
| `tests/report-exporters.test.ts` | Exact outputs, unknown-format, copy-protection, and openness proofs |

## How OCP is honored

| Change | Lands in |
|---|---|
| New format ("pipes", XML…) | One new `TextExporter` class + assembly entry |
| Format-name collision | Rejected at service construction (duplicate names) |
| Row-shape changes | Contract redesign deliberately — not a kind addition |

## Alternatives rejected

- **Central format switch** — every format edits the exporter centre and
  its tests; caller knowledge of format strings spreads.
- **Pre-rendered string contract** (`exportRows` receives joined text) —
  too narrow: formats need row structure to render differently.
- **Plugin registry/discovery** — speculative machinery for an unproven
  external-author ecosystem (YAGNI until evidenced).

## Honest limits

CSV has no quoting/escaping (teaching simplification, documented in
code), Markdown assumes a header row (service guarantees non-empty),
and assembly is manual (Stage 4 formalizes it).
