# Diagram 03 — Swapping Implementations Behind One Contract (Flowchart)

**Question this diagram answers:** what changes, and what provably does
not, when the implementation behind an abstraction is replaced?

```mermaid
flowchart TB
    Contract["TemperatureSensor<br/>celsius(): number"]
    Digital["DigitalThermometer<br/>stores Celsius directly"]
    Raw["RawAdcThermometer<br/>stores 0..1023, converts internally"]
    Fake["test fake object literal<br/>celsius: () => 7"]
    Display["WeatherDisplay<br/>uses the contract only"]
    Digital --> Contract
    Raw --> Contract
    Fake --> Contract
    Contract --> Display
```

**Read it as:** three arrows point *into* one contract; one arrow leaves
it toward the caller. Replacing any implementation — hardware digital
sensor, raw ADC sensor, or a test fake — changes nothing downstream of
the contract. The exercise repeats the same shape for book search:
linear scan today, inverted index tomorrow, catalog untouched.

**Back to the lesson:** [Lesson §2 — stability of the contract](../README.md#2-concept-explanation).
