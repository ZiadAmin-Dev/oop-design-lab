# Example: Document Converter — Inheritance and Polymorphism

A small, self-contained lab for
[Lesson 03 — Inheritance and Polymorphism](../../README.md). Real document
bytes are fake (in-memory sample strings) — the lesson is the *design*:
one abstract skeleton, many format steps.

## Run it

From this folder (`examples/document-converter/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **8 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`; this lab also enables
`noImplicitOverride`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/document-converter.ts` | Abstract base: formats, template method `convert`, hooks, validation; `SourceDocument`/`ConversionResult` interfaces |
| `src/pdf-to-text-converter.ts` | `PdfToTextConverter`: overrides `convertContent` (strips fake header) |
| `src/docx-to-pdf-converter.ts` | `DocxToPdfConverter`: overrides `convertContent` (adds fake header) |
| `tests/document-converter.test.ts` | Template order, dispatch, narrowing, validation proofs |
| `package.json` / `tsconfig.json` | Independent strict package |

## What to notice, idea by idea

1. **Template method** — `convert` fixes validate → readMetadata →
   convertContent → writeOutput. Subclasses cannot skip validation.
2. **Overriding + runtime dispatch** — the same call through a
   `DocumentConverter` reference runs the actual subclass's step.
3. **Abstract vs. interface** — abstract class for shared state +
   workflow; interfaces for the data shapes crossing the boundary.
4. **Upcasting** — `DocumentConverter[]` mixes subtypes freely; adding a
   format means adding a class, editing nothing existing.
5. **Safe narrowing** — `instanceof` proves the subtype at run time;
   contrast with a blind `as` assertion (try it in a scratch file and
   feed it the wrong converter to feel the failure).
6. **Compile-time walls** — `new DocumentConverter(...)` is refused by
   `tsc`; a subclass missing `override` is refused too. Try both.

## Try this before reading the tests

Predict, then run:

1. Convert a DOCX document with `PdfToTextConverter` — which step throws?
2. Convert PDF content without the `%PDF` header — which step throws?
3. Put all three test converters in one base-typed array — outputs?
4. Override `writeOutput` in a scratch subclass — do the steps change?

## Honest limits of this lab

- Fake headers stand in for real parsing/rendering — out of scope here.
- One hierarchy level only; deeper hierarchies are a known risk (§2.7).
- If validation itself started varying per format, step composition
  (Lesson 04) would be the next design conversation.
