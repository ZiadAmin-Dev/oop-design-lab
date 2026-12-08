# Diagram 03 — Four Reasons to Change, Four Homes (Flowchart)

**Question this diagram answers:** where does each kind of change land
after the split — the SRP test made pictorial?

```mermaid
flowchart TB
    God["RegistrationService (god version)<br/>validate + hash + store + announce"]
    Policy["password policy changes<br/>(length, symbols)"]
    Crypto["hash algorithm changes<br/>(sha256 -> bcrypt)"]
    Storage["storage changes<br/>(memory -> database)"]
    Wording["welcome wording/channel changes"]
    Policy --> God
    Crypto --> God
    Storage --> God
    Wording --> God
```

Caption (before): four unrelated change sources, one class — every
edit risks the other three, and tests must build the whole world.

```mermaid
flowchart TB
    Validator["RegistrationValidator<br/>policy changes land here"]
    Hasher["PasswordHasher<br/>algorithm changes land here"]
    Repo["UserRepository<br/>storage changes land here"]
    Notifier["WelcomeNotifier<br/>wording/channel land here"]
    Service["RegistrationService<br/>sequence changes land here"]
    Service --> Validator
    Service --> Hasher
    Service --> Repo
    Service --> Notifier
```

Caption (after): each reason has one home. The service changes only
when the *workflow* changes — the SRP sentence from Lesson §2 made
visible as arrows.

**Back to the lesson:** [Lesson §2 — one reason to change](../README.md#2-concept-explanation).
