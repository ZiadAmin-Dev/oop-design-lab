# Diagram 02 — Displaying Through the Sensor Abstraction (Sequence)

**Question this diagram answers:** who sends what to whom when the
display shows a temperature — and where is the conversion formula?
(Not in the display. That absence is the diagram's point.)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Display as display (WeatherDisplay)
    participant Sensor as sensor (TemperatureSensor)

    User->>Display: show()
    Display->>Sensor: celsius()
    Sensor-->>Display: number (already Celsius)
    Display-->>User: "Temperature: X.X°C"
```

**Read it as:** one question goes in (`show()`), one message crosses to
the sensor (`celsius()`), one plain number comes back, one formatted
string leaves. Whether the sensor measured digitally or converted a raw
ADC value internally never appears — callers see a temperature, never
a mechanism. Swap the participant's concrete class and every arrow in
this picture is unchanged.

**Back to the lesson:** [Lesson §3 — display programmed to the contract](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
