# Example: Document Converter — Inheritance

A small, self-contained lab for
[Lesson 03 — Inheritance](../../README.md). Real document bytes are fake
(in-memory sample strings) — the lesson is the hierarchy mechanics:
`extends`, `super(...)`, protected steps, abstract methods, overriding.

## Run it

From this folder (`examples/document-converter/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **6 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`; this lab also enables
`noImplicitOverride`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/document-converter.ts` | Abstract base: formats, template method `convert`, hooks, validation |
| `src/pdf-to-text-converter.ts` | Subclass: `super("PDF", "TXT")` + one override |
| `src/docx-to-pdf-converter.ts` | Subclass: `super("DOCX", "PDF")` + one override |
| `tests/document-converter.test.ts` | Template order, hook override, inherited/subclass validation proofs |

## What to notice, idea by idea

1. **Constructor chain** — subclasses fix formats via `super(...)`;
   base guards (non-blank, distinct) protect every subtype at once.
2. **Protected surface** — template steps are `protected`: the family
   surface, hidden from outside callers.
3. **Abstract step** — `convertContent` has no default; the compiler
   refuses incomplete subclasses and refuses `new DocumentConverter()`.
4. **Hooks vs. abstract** — `writeOutput` may be overridden;
   `convertContent` must be. Order/validation cannot be skipped.
5. **One level deep** — restraint is deliberate (fragile-base risk).

Deliberately *not* here: treating subtypes through base references en
masse — that is Lesson 04 (Polymorphism) with its own lab.

## Try this before reading the tests

Predict, then run:

1. `new DocumentConverter("A", "B")` — what does `tsc` say?
2. A subclass that forgets `override` on `convertContent` — compiler?
3. Override `writeOutput` in a scratch subclass — steps still ordered?
4. Pass a DOCX document to the PDF converter — which step throws?

## Honest limits of this lab

- Fake headers stand in for real parsing — out of scope.
- One hierarchy level only; deeper hierarchies are a known risk.
- If validation itself started varying per format, step composition
  (Lesson 05) would be the next design conversation.
