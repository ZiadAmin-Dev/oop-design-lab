# Diagram 02 — One Conversion, Step by Step (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
and what comes back — for one `convert` call through the template method.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Converter as converter (DocumentConverter)
    participant Pdf as actual object (PdfToTextConverter)

    User->>Converter: convert(pdfDocument)
    alt format matches and content is valid
        Converter->>Converter: validate(document)
        Converter->>Converter: readMetadata(document)
        Converter->>Pdf: convertContent(content)
        Pdf-->>Converter: converted text
        Converter->>Converter: writeOutput(converted)
        Converter-->>User: ConversionResult (output, metadata, steps)
    else wrong format, blank content, or invalid payload
        Converter-->>User: throws Error, no result is produced
    end
```

**Read it as:** the user talks only to the base-type reference. The base
class runs its fixed skeleton — validate, read metadata, convert, write —
but the middle step is dispatched to the *actual object*: this
`PdfToTextConverter` answers with its own `convertContent`, stripping the
PDF header. Swap the object for a `DocxToPdfConverter` and the same call
shape produces PDF output instead. A rejected document throws before any
result exists — there is no half-converted output to clean up.

**Back to the lesson:** [Lesson §3 — override and dispatch](../README.md#3-small-typescript-example)
and [§6 — tests](../README.md#6-tests). Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
