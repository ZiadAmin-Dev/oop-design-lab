# Scenario Ideas — Inheritance and Polymorphism

## Document conversion pipeline
A conversion workflow may require common steps such as validating input, reading metadata, converting content, and writing output. Compare:
- an `abstract class` with a Template Method when the workflow skeleton is genuinely shared;
- an `interface` when only a capability/contract is shared and implementations need not share base state;
- composition with step objects when the steps themselves vary independently.

Possible concrete converters: PDF→TXT, PDF→DOCX, DOCX→PDF. Do not assume every format can share identical steps; discover the real invariants and variation points first.
