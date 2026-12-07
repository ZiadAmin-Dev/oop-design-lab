# Reference Solutions

## Rule: a solution always exists

**Every exercise in every lesson has a complete reference solution in this
folder, present from the start.** Do not wait for a learner attempt, and do
not assume the learner will write anything first — author the solution
solution-first, prove it with tests, and link it from the exercise.

## Folder structure

Solutions mirror the roadmap so a lesson's exercise is easy to find:

```text
solutions/
  <stage-folder>/            e.g. 00-oop-foundations/
    <lesson-folder>/         e.g. 01-classes-and-objects/
      <exercise-folder>/     e.g. 01-library-book-copy/
        README.md            how to run, requirement mapping, rejected alternatives
        package.json         independent package per solution (pinned lockfile)
        package-lock.json
        tsconfig.json        strict TypeScript
        src/                 implementation
        tests/               Vitest tests proving the acceptance criteria
```

Each solution is an independent lab: its own package, its own
`npm install` / `npm test` / `npm run typecheck`, passing before it is
linked from the exercise. Document alternatives when trade-offs are
meaningful, following the exercise's reflection questions.

## Index

| Stage | Lesson | Exercise | Solution |
|---|---|---|---|
| 0. OOP Foundations | [01 Classes and Objects](../learning-path/00-oop-foundations/01-classes-and-objects/README.md) | [Library Book Copy](../learning-path/00-oop-foundations/01-classes-and-objects/exercises/01-library-book-copy.md) | [Reference solution](./00-oop-foundations/01-classes-and-objects/01-library-book-copy/README.md) |
| 0. OOP Foundations | [02 Encapsulation and Abstraction](../learning-path/00-oop-foundations/02-encapsulation-and-abstraction/README.md) | [Flashcard Deck](../learning-path/00-oop-foundations/02-encapsulation-and-abstraction/exercises/01-flashcard-deck.md) | [Reference solution](./00-oop-foundations/02-encapsulation-and-abstraction/01-flashcard-deck/README.md) |
| 0. OOP Foundations | [03 Inheritance and Polymorphism](../learning-path/00-oop-foundations/03-inheritance-and-polymorphism/README.md) | [Shapes](../learning-path/00-oop-foundations/03-inheritance-and-polymorphism/exercises/01-shapes.md) | [Reference solution](./00-oop-foundations/03-inheritance-and-polymorphism/01-shapes/README.md) |
| 0. OOP Foundations | [04 Composition and Delegation](../learning-path/00-oop-foundations/04-composition-and-delegation/README.md) | [Coffee Machine](../learning-path/00-oop-foundations/04-composition-and-delegation/exercises/01-coffee-machine.md) | [Reference solution](./00-oop-foundations/04-composition-and-delegation/01-coffee-machine/README.md) |
| 1. OO Design Fundamentals | [01 Object-Oriented Thinking](../learning-path/01-object-oriented-design/01-object-oriented-thinking/README.md) | [Bike Rental](../learning-path/01-object-oriented-design/01-object-oriented-thinking/exercises/01-bike-rental.md) | [Reference solution](./01-object-oriented-design/01-object-oriented-thinking/01-bike-rental/README.md) |

Add a row here whenever a lesson's exercise solution is added.
