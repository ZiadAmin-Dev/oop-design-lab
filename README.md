# OOP Design Lab

A hands-on place to **learn and master Object-Oriented Programming (OOP) and Low-Level Design (LLD)**.

## What this repository is really about

This repository teaches you how to **design software**, not how to memorize language features or design patterns.

You will practice how to:

- find the right objects for a problem;
- give each object clear responsibilities;
- choose relationships and abstractions that fit;
- manage dependencies and boundaries;
- model a business domain;
- test behavior and review a design;
- change the design when new requirements arrive.

## Important: the ideas are not tied to C#

OOP and LLD are **language-independent** ways of thinking. You can use them in Java, C++, TypeScript, Python, Go, Kotlin, or any other language with objects.

- **C# is the main language used for worked examples here.** It is clear, readable, and widely used. It is a teaching tool, not the subject of the repository.
- When another language explains an idea better, we compare briefly — for example, C++ or TypeScript.
- If you prefer another language, keep the design lesson and translate the small example. The decision and the trade-off matter more than the syntax.

This is **not**:

- a C# syntax course;
- a tutorial for one framework;
- one big application that every lesson belongs to;
- a list of patterns to memorize.

## Who this is for

- Learners who already know basic programming and want to design better software.
- Developers preparing for low-level design interviews.
- Anyone who wants a clear, gradual path from OOP building blocks to complete system design.

## How we learn

Every topic follows **Guided Mode**:

1. See the problem first.
2. Understand the concept and when to use it — and when not to.
3. Walk through a small example.
4. Compare alternatives and trade-offs.
5. Build a slightly larger example together, step by step.
6. Add tests that prove behavior.
7. Write down the design decision.

The mentor explains before implementing and will not dump a complete solution before you understand the problem.

Examples deliberately use different domains. PDF conversion explains an abstract base class and Template Method, payment providers explain Strategy and Adapter, and a vending machine explains State. One domain is never forced onto every concept.

## Start here

1. Read the [roadmap](./docs/roadmap/roadmap.md) to see the 12 learning areas.
2. Follow the [learning method](./docs/overview/learning-method.md) so you know what "complete" means.
3. Open the current module in [`learning-path/`](./learning-path/README.md).
4. Look things up in the [`reference/`](./reference/README.md) library while you work.
5. Record your progress in [`progress.md`](./docs/progress/progress.md) only after you can explain, implement, test, and review the topic.

## Repository map

| Folder | What you will find there |
|---|---|
| [`learning-path/`](./learning-path/README.md) | Lessons from OOP foundations to backend-specific design |
| [`case-studies/`](./case-studies/README.md) | Nine complete LLD systems to design after the modules |
| [`reference/`](./reference/README.md) | Quick lookup: principles, patterns, UML, DDD, testing, architecture, and an LLD playbook |
| [`docs/`](./docs/README.md) | Roadmap, templates, glossary, progress, session records, and decisions |
| [`solutions/`](./solutions/README.md) | Reference solutions — attempt the exercise first |
| [`scripts/`](./scripts/check-links.ps1) | Small checks, including the Markdown link checker |

Examples stay independent. There is no single root solution that forces unrelated lessons together. See [ADR-002](./docs/design-decisions/ADR-002-independent-labs.md).

## Code conventions

- Keep examples small, focused, and self-contained.
- Use tests to prove behavior, not to increase the test count.
- Do not introduce a design pattern without a real reason.
- Do not connect every example to one framework or one application.
- For C# examples we use .NET 10 and xUnit, with nullable reference types enabled; see [ADR-001](./docs/design-decisions/ADR-001-csharp-toolchain.md). These are tooling choices for the labs, not a requirement of OOP or LLD.
- Authors and agents should follow the [authoring toolkit](./docs/overview/authoring-toolkit.md) for diagram choices, examples, and validation.

## Language of the documentation

All documentation and explanations are written in **simple English** so the repository stays searchable and easy to maintain. Standard technical terms stay in English. See [ADR-003](./docs/design-decisions/ADR-003-english-only-documentation.md).

## Session rules

The AI mentor follows [`AGENTS.md`](./AGENTS.md). It states the lesson sequence, the Guided Mode rules, the diagram rules, and how decisions and progress are recorded.

At the end of a session, the mentor summarizes what was learned, the decision and its reason, the code or tests changed, remaining gaps, and the exact next topic.
