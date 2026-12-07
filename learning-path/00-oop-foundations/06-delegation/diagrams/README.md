# Lesson 06 Diagrams — Source Notes (Delegation)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for delegation in motion,
flowchart for the added-value pattern, state diagram when behavior
depends on state. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md),
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md),
and
[state machine reference](../../../../reference/uml/state-machine-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Who holds whom — remote has-a television, delegates to it? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| What happens on a channel-up press, on vs. off? | `sequenceDiagram` with `autonumber` | [02-press-sequence.md](./02-press-sequence.md) |
| What value does the delegator add beyond forwarding? | `flowchart` | [03-delegation-added-value.md](./03-delegation-added-value.md) |
| When is the television off, and what may happen in each state? | `stateDiagram-v2` | [04-television-state.md](./04-television-state.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
