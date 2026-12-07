# Example: Document Pipeline — Composition

A small, self-contained lab for
[Lesson 05 — Composition](../../README.md). It rebuilds the Lesson 03
converter problem structurally: the pipeline *has-a* validator, reader,
converter, and writer — injected by contract at construction.

## Run it

From this folder (`examples/document-pipeline/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **9 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/document-pipeline.ts` | Step interfaces + `DocumentPipeline` (holds parts privately, runs them in order) |
| `src/default-steps.ts` | `FormatContentValidator`, `SimpleMetadataReader`, `IdentityOutputWriter` |
| `src/pdf-to-text-content-converter.ts` | Content part: strips fake PDF header |
| `src/docx-to-pdf-content-converter.ts` | Content part: adds fake PDF header |
| `tests/document-pipeline.test.ts` | Order, swap, sharing, fail-fast, and guard proofs |

## What to notice, idea by idea

1. **Has-A structure** — four collaborators, each one job, each typed
   by a one-method interface.
2. **Constructor injection** — parts are supplied at assembly; missing
   parts fail at construction, not mid-conversion.
3. **Independent axes** — swap validator strictness, converter, or
   writer alone; combinations a hierarchy would multiply are free.
4. **Sharing is explicit** — one converter instance serves two
   pipelines; parts outlive and out-share wholes by design.
5. **Honest diagrams** — plain "has-a" associations, not ownership
   diamonds, because parts are externally supplied.

Message-by-message forwarding (delegation proper) is Lesson 06; here
the *structure* — who holds whom, by what contract — is the subject.

## Try this before reading the tests

Predict, then run:

1. Swap only the converter — which result fields may change?
2. Assemble lenient + uppercase + shout — which lab classes do you need?
3. Share one converter between two pipelines — interference?
4. Pass `null` as the writer via a cast — failure at construction or conversion?

## Honest limits of this lab

- Fake headers stand in for real parsing, as in Lesson 03.
- Assembly is manual wiring in code/tests; DI containers and the
  Composition Root are Stage 4 topics — deliberately not here.
- Parts are synchronous; async pipelines arrive in Stage 10.
