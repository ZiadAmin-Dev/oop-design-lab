# Diagram 02 — Generating a Report Across Contracts (Sequence)

**Question this diagram answers:** who sends what to whom when one report
is generated — and which steps are *not* reached when a step refuses?

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Service as service (ReportService)
    participant Source as dataSource
    participant Formatter as formatter
    participant Sender as sender

    User->>Service: generateAndSend("Scores")
    Service->>Service: title non-blank?
    alt blank title
        Service-->>User: throws Error, nobody is asked
    else valid title
        Service->>Source: fetchRows()
        Source-->>Service: rows
        Service->>Formatter: format(title, rows)
        Formatter-->>Service: report text
        Service->>Sender: send(report)
        Service-->>User: report text
    end
```

**Read it as:** three delegations in fixed order, each through a small
contract. Fail-fast is structural: a throwing formatter means the
sender arrow never happens (the tests assert the empty log). The
concrete classes behind `source`, `formatter`, and `sender` do not
appear in this picture at all — swap any of them and every arrow stays.

**Back to the lesson:** [Lesson §3 — the stable core](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
