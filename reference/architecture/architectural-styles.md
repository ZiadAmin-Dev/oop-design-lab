# Architectural Styles

All four styles below enforce some version of "dependencies point inward." They differ in how they name and arrange the boundary.

| Style | Core idea | Use when | Cost |
|---|---|---|---|
| Layered | Presentation → Application → Domain → Infrastructure | Starting point for most learning systems | Layers can become rigid if every call must pass through all of them |
| Hexagonal (Ports & Adapters) | Domain exposes ports; adapters implement them for the outside world | Several ways to drive or persist the same domain | More interfaces and wiring |
| Clean | Concentric rings; dependencies only point toward the center | You want explicit use-case and entity rings | Terminology and ceremony can obscure a small example |
| Onion | Domain at the center, infrastructure outside | Similar to Clean, emphasizes domain primacy | Overlap with Clean; choose one vocabulary |

## Ports and adapters in plain terms

- A **port** is a contract the application needs, written in the application's language.
- An **adapter** is code that makes a concrete technology satisfy that port.
- The domain never mentions the technology; infrastructure depends on the port.

Example: `INotificationSender` is a port. `EmailNotificationSender` and `SmsNotificationSender` are adapters.

## Choosing in this repository

1. Start **Layered** and keep dependencies inward.
2. Introduce a **port** when a second adapter appears or an external boundary must be mocked.
3. Read Clean and Onion as variations, not as extra work to add on top of Layered.

## Common mistake

Adopting an architecture because it sounds professional, then spending more time on folders and registrations than on domain rules. The design must answer a real change difficulty.

## Related

- [Architectural styles lesson](../../learning-path/09-software-architecture-and-boundaries/03-architectural-styles/README.md)
- [Modular design](../../learning-path/09-software-architecture-and-boundaries/04-modular-design/README.md)
