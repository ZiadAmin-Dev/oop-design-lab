# Example — Document Converter

Use this as an illustrative scenario for abstract classes, interfaces, inheritance, polymorphism, and Template Method. It is a learning example, not a claim that all document formats have the same technical conversion pipeline.

## Explore
1. Begin with two unrelated converter classes and duplicated workflow code.
2. Identify which steps are genuinely invariant and which vary by format.
3. Try a shared abstract base class with a fixed workflow only if the invariant is real.
4. Compare with an interface-only design and a composition-based pipeline.
5. Add a new converter and test whether existing behavior remains correct.

Keep `src/` and `tests/` framework-free until a test framework is selected for the lab.
