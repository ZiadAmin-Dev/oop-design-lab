# Diagram 02 — Delegation During One Convert (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
when the pipeline converts a document? Notice who does *not* appear: the
pipeline itself performs no validation, reading, converting, or writing —
it only delegates, in order.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Pipeline as pipeline (DocumentPipeline)
    participant Validator as validator
    participant Reader as metadataReader
    participant Converter as contentConverter
    participant Writer as outputWriter

    User->>Pipeline: convert(document)
    Pipeline->>Validator: validate(document)
    Validator-->>Pipeline: ok
    Pipeline->>Reader: readMetadata(document)
    Reader-->>Pipeline: metadata string
    Pipeline->>Converter: convert(content)
    Converter-->>Pipeline: converted content
    Pipeline->>Writer: writeOutput(converted)
    Writer-->>Pipeline: final output
    Pipeline-->>User: ConversionResult
```

**Read it as:** one message arrives at the pipeline; four messages leave
it, one to each collaborator, each result feeding the next step. If the
validator throws, the arrows after it never happen — the tests prove the
later collaborators are not called. Swap any participant for another
implementation of the same contract and this picture is unchanged:
that stability is what delegation buys.

**Back to the lesson:** [Lesson §3 — delegation core](../README.md#3-small-typescript-example)
and [§6 — tests](../README.md#6-tests). Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
