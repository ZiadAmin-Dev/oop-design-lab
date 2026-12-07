# Example: Document Pipeline — Composition and Delegation

A small, self-contained lab for
[Lesson 04 — Composition and Delegation](../../README.md). It rebuilds the
Lesson 03 converter problem with composition: the pipeline *has-a*
validator, reader, converter, and writer, and *delegates* to them.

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
| `src/document-pipeline.ts` | Step interfaces + `DocumentPipeline` (holds parts, delegates in order) |
| `src/default-steps.ts` | `FormatContentValidator`, `SimpleMetadataReader`, `IdentityOutputWriter` |
| `src/pdf-to-text-content-converter.ts` | Content step: strips fake PDF header |
| `src/docx-to-pdf-content-converter.ts` | Content step: adds fake PDF header |
| `tests/document-pipeline.test.ts` | Order, recording-fake, fail-fast, and swap proofs |

## What to notice, idea by idea

1. **Has-A, not Is-A** — the pipeline *has* four collaborators; it does
   not inherit conversion behavior from anywhere.
2. **Delegation with added value** — the pipeline adds sequencing,
   construction guards, fail-fast stopping, and result assembly. It
   contains zero format knowledge.
3. **Contracts over classes** — parts are typed by one-method
   interfaces; test doubles are plain object literals.
4. **Independent variation** — swap any single part (validator
   strictness, converter, writer) without touching the others; mix
   combinations a subclass hierarchy cannot express cleanly.
5. **Sharing** — one converter instance can serve two pipelines; parts
   supplied from outside may outlive and out-share the whole.
6. **Fail-fast messages** — a throwing validator means later
   collaborators are never called (the tests' empty log proves it).

## Try this before reading the tests

Predict, then run:

1. Assemble lenient validator + uppercase converter + shout writer —
   what output, which classes from the lab do you actually need?
2. Reject at validation — which collaborators' logs stay empty?
3. Share one PDF converter between two pipelines — any interference?
4. Pass `null` as the writer (via a cast) — when does it fail, at
   construction or at conversion? Why is construction the better answer?

## Honest limits of this lab

- Fake headers stand in for real parsing, as in Lesson 03.
- Assembly is manual (by hand in code/tests). A Composition Root and
  DI containers are Stage 4 topics — deliberately not here.
- Steps are synchronous and in-memory; async pipelines arrive in Stage 10.
