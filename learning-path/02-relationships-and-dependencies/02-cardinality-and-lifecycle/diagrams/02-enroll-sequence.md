# Diagram 02 — Enrolling Through the Service (Sequence)

**Question this diagram answers:** who sends what to whom when one
enrollment is created — and where are capacity/uniqueness decided?

```mermaid
sequenceDiagram
    autonumber
    actor Registrar
    participant Service as service (EnrollmentService)
    participant Course as course (Course)
    participant Student as student (Student)
    participant Enrollment as enrollment (Enrollment)

    Registrar->>Service: enroll(student, course, term)
    Service->>Course: activeEnrollments (duplicate check)
    alt duplicate active enrollment exists
        Service-->>Registrar: throws Error, nothing created
    else no duplicate
        Service->>Course: hasOpenSeat?
        alt course is full
            Service-->>Registrar: throws Error, nothing created
        else seat available
            Service->>Enrollment: new Enrollment(student, course, term)
            Enrollment->>Student: registerEnrollment(this)
            Enrollment->>Course: registerEnrollment(this)
            Enrollment-->>Service: linked enrollment
            Service-->>Registrar: enrollment
        end
    end
```

**Read it as:** checks happen *before* creation, in the service; the
linking happens *inside* the `Enrollment` constructor, in one place.
Neither side can drift: by the time `enroll` returns, student and course
both list the new enrollment — or no enrollment exists at all.

**Back to the lesson:** [Lesson §3 — service-enforced M:N](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
