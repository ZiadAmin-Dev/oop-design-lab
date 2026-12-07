# Lesson: Delegation

Delegation: forwarding messages to collaborators with added value —
guards, sequencing, result handling, fail-fast, and when delegation is
just pass-through noise.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

> Composition (Lesson 05) built the structure — *which parts an object
> holds*. This lesson studies the behavior: *how* the holder forwards
> work to its parts, and what it adds when it does.

## Roadmap location

- **Stage:** 0 — OOP Foundations
- **Topic folder:** `learning-path/00-oop-foundations/06-delegation/`
- **Prerequisites:** [Lesson 05 — Composition](../05-composition/README.md)
  and [Lesson 02 — Encapsulation and Abstraction](../02-encapsulation-and-abstraction/README.md).
- **Reference pages:**
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [sequence diagram notation](../../../reference/uml/sequence-diagrams.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- explain delegation as message forwarding *with added value*;
- name the delegator's added jobs: guards, sequencing, translation,
  result handling, caching;
- predict fail-fast behavior: when a step refuses, who is never asked;
- distinguish valuable delegation from pass-through noise;
- trace a delegation chain in a sequence diagram.

---

## 1. Problem / motivation

A television has buttons' worth of behavior — power, channel, volume —
with rules: nothing works while off, volume is a whole number 0–100,
channels run 1–99. Users hold a remote with pressable buttons.

Two naive designs:

```typescript
// (a) Users drive the TV directly: every caller must know the rules.
tv.turnOn();
tv.channelUp();          // works only because caller remembered turnOn
tv.setVolume(101);       // throws deep inside TV with a TV-level message

// (b) Remote duplicates the TV's logic:
class Remote {
  channel = 1;           // remote keeps its OWN channel copy...
  pressChannelUp() { this.channel++; }  // ...which desyncs from the TV
}
```

Design (a) leaks the worker's rules into every caller. Design (b)
duplicates state — the remote's channel and the TV's channel drift
apart instantly.

The delegation design: **the remote holds the TV (Lesson 05 composition)
and forwards each press to it — adding guards and translation, owning
no duplicated state.** The TV remains the single owner of power,
channel, and volume.

**Pause and predict:** the TV is off and the user presses channel-up on
the remote. In the delegation design, who refuses — and does the TV
ever hear about the press?

---

## 2. Concept explanation

### 2.1 Delegation: forwarding with added value

**Delegation** means an object (the *delegator*) receives a request and
forwards it to a collaborator (the *worker*), possibly transforming,
guarding, or sequencing the work. The worker owns the real behavior
and state; the delegator owns *policy about the interaction*.

Our remote delegates every press to the television:

```typescript
public pressChannelUp(): number {
  this.#requireOn("change channel");          // added value: guard
  return this.#television.channelUp();        // delegation: the work
}
```

Two layers of protection result: the remote refuses early with a
user-level message ("Turn the television on…"), and the TV still
guards itself for direct callers. Defense in depth, each layer honest
about its own job.

### 2.2 What a good delegator adds

Pure forwarding (`pressX() { return tv.x(); }` forever) adds nothing —
delete the wrapper. Delegation earns its place by adding at least one of:

| Added value | Remote example | Pipeline example (Lesson 05) |
|---|---|---|
| **Guards / preconditions** | refuses channel/volume presses while off | constructor rejects missing parts |
| **Sequencing** | — (single steps) | validate → read → convert → write, always |
| **Translation** | button press → method call + returned state | document → result object with steps |
| **Result handling** | returns the TV's new channel/volume to display | assembles output + metadata + steps |
| **Caching / conditional delegation** | (exercise) fetcher delegates only on cache miss | — |

If you cannot name the added value in one sentence, the delegation is
probably pass-through noise (§8).

### 2.3 Fail-fast: refusals stop the chain

When a guard or a worker refuses, delegation stops: later steps are
never asked. This is deliberate semantics, visible in both labs:

- remote off → channel press refused at the remote; TV untouched;
- pipeline validator throws → converter and writer never run.

Fail-fast keeps failure states clean (nothing half-done) and makes
tests precise: "the log is empty" is a stronger claim than "output
looks right" (§6).

### 2.4 One-way messages: no callbacks home

Healthy delegation flows **one way**: delegator → worker. Workers do
not call back into their delegators (no cycles, no surprise re-entry).
If a worker needs to notify its holder, that is a *new* contract in
the opposite direction (an event/listener interface — Stage 5 patterns),
designed explicitly, never an accidental back-reference.

### 2.5 Delegation chains and self-delegation

Delegators can wrap delegators: a caching fetcher (this lesson's
exercise solution) implements the same contract it delegates to, so
fetchers wrap fetchers. Chains stay sane while each link adds its one
value (cache hit/miss) and forwards faithfully otherwise. Long chains
with no added value per link are the smell (§8) — trace them in a
sequence diagram before trusting them.

### 2.6 What delegation does not solve

- It does not create the structure: without composition (Lesson 05)
  there is nothing to delegate *to*.
- It does not replace worker-side guards: direct callers bypass the
  remote entirely, so the TV must still protect itself (Lesson 02).
- It is not inheritance: the remote need not *be a* TV to forward its
  presses — often the whole point (§2.1's sentence test).

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/television-remote/`](./examples/television-remote/README.md).

### Step A — The worker: `Television` owns all state and its guards

```typescript
export class Television {
  #isOn = false;
  #channel = 1;
  #volume = 10;

  public get isOn(): boolean { return this.#isOn; }
  public get channel(): number { return this.#channel; }
  public get volume(): number { return this.#volume; }

  public channelUp(): number {
    this.#requireOn("change channel");
    if (this.#channel < Television.MAX_CHANNEL) {
      this.#channel += 1;
    }
    return this.#channel;
  }
  // turnOn/turnOff/channelDown/setVolume: same guarded shape
}
```

### Step B — The delegator: `RemoteControl` owns no TV state

```typescript
export class RemoteControl {
  #television: Television;

  constructor(television: Television) {
    if (television == null) {
      throw new Error("A television is required.");
    }
    this.#television = television;
  }

  public pressPower(): boolean {
    if (this.#television.isOn) {
      this.#television.turnOff();
    } else {
      this.#television.turnOn();
    }
    return this.#television.isOn;
  }

  public pressChannelUp(): number {
    this.#requireOn("change channel");
    return this.#television.channelUp();
  }

  public pressVolumeUp(): number {
    this.#requireOn("raise volume");
    const next = Math.min(Television.MAX_VOLUME, this.#television.volume + 1);
    return this.#television.setVolume(next);
  }

  #requireOn(action: string): void {
    if (!this.#television.isOn) {
      throw new Error(`Turn the television on before you ${action}.`);
    }
  }
}
```

Notice the division of labor: *policy* (on/off guard, clamping,
user-level wording) in the remote; *state and its invariants* in the
TV. The press sequence — on vs. off — is drawn in
[`diagrams/02-press-sequence.md`](./diagrams/02-press-sequence.md), and
the TV's own Off/On lifecycle in
[`diagrams/04-television-state.md`](./diagrams/04-television-state.md).

### Step C — Delegation you can observe

```typescript
const tv = new Television();
const remote = new RemoteControl(tv);

remote.pressPower();        // true — delegated turnOn
remote.pressChannelUp();    // 2 — delegated, result returned
tv.setVolume(77);           // changed directly on the worker...
remote.pressVolumeUp();     // 78 — remote reads live TV state, no copy
```

That last line is the proof of no duplicated state: the remote's next
press starts from the TV's current volume, always.

**Read the class diagram as:** "`RemoteControl` *has a* `Television`
and forwards presses to it, adding guards. All channel/volume state
lives in exactly one place — the TV."

```mermaid
classDiagram
    class Television {
        -isOn
        -channel
        -volume
        +turnOn() void
        +turnOff() void
        +channelUp() int
        +channelDown() int
        +setVolume(volume) int
    }
    class RemoteControl {
        -television
        +pressPower() boolean
        +pressChannelUp() int
        +pressChannelDown() int
        +pressVolumeUp() int
        +pressVolumeDown() int
    }
    RemoteControl --> Television : delegates presses to
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Users drive the TV directly | No wrapper at all | Every caller relearns TV rules; TV-level errors leak to users; no policy point | Fine for the TV's own API consumers; wrong for button-press UX |
| Remote duplicates TV state (§1b) | Remote "works" standalone in demos | Two sources of truth desync immediately | Rejected: duplicated state is the delegation disease |
| **Chosen:** remote delegates with guards | Single state owner; user-level refusals; forwardable to any worker object | One indirection hop to trace; guard logic must mirror worker rules honestly | Chosen for this lesson |
| Inheritance (`SmartRemote extends Television`) | Press methods look built-in | False is-a (a remote is not a television); inherits a huge surface to maintain | Rejected by the §2.1 sentence test from Lesson 05 |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `Television`: off at birth (channel 1, volume 10); guarded
   `turnOn/turnOff/channelUp/channelDown/setVolume` (whole 0–100,
   clamping channels at 1..99).
2. `RemoteControl(television)`: null-guarded injection, no own state.
3. Presses: power toggles by delegation; channel/volume presses guard
   `isOn` in the remote *before* delegating, return the TV's result,
   and clamp volume steps at the edges.

Build it in small steps:

1. **Worker first.** TV state + guards + tests for direct use.
   *Pause:* which refusals belong to the TV itself, forever?
2. **Delegator skeleton.** Constructor guard + `pressPower`.
   Predict `isOn` after two presses.
3. **Guarded presses.** Add `#requireOn` *before* delegating channel
   presses. Predict the off-state behavior and TV untouched proof.
4. **Live-state proof.** Change volume directly on the TV, then press
   volume-up on the remote. Predict the returned value (77 → 78 is
   the lab's version; yours will differ by construction).
5. **Two remotes, two TVs.** Prove independence — delegation targets
   are per-remote, never shared globals.

Final design: [`examples/television-remote/src/remote-control.ts`](./examples/television-remote/src/remote-control.ts)
(with `television.ts`) and tests in
[`examples/television-remote/tests/television-remote.test.ts`](./examples/television-remote/tests/television-remote.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **14 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Delegation idea | Test(s) |
|---|---|
| Worker guards itself | TV refuses channel/volume while off; invalid volume rejected, state unchanged |
| Delegated power/channel | presses return live TV state; TV fields prove the work happened there |
| Delegator guard (added value) | off-state press throws the user-level error and TV state is untouched |
| No duplicated state | direct TV change (volume 77) is the base of the next remote press (78) |
| Per-instance targets | two remotes/TVs: presses never cross-talk |
| Construction guard | null television rejected |

Edge cases deliberately covered: channel clamping at 1 (no wrap),
volume clamping at 0/100 through the remote, fractional/NaN volume
rejected by the worker. Not tested: brands/models of TV (a worker
variation for later lessons), async presses (Stage 10).

---

## 7. Design decisions and notes

- **Decision made:** `RemoteControl` owns no channel/volume state; it
  delegates every press to its injected `Television`, adding an
  on-guard with user-level wording, edge clamping for volume steps,
  and returning live results. The TV independently guards itself.
- **Alternatives rejected:** direct-drive callers, state-duplicating
  remote, `SmartRemote extends Television` — reasons in §4.
- **Local note:** [001-remote-delegation-design](./design-decisions/001-remote-delegation-design.md)
- **Design review in one breath:** trace any press in the sequence
  diagram — user → remote (guard) → TV (work) → result — and every hop
  has a named job. That traceability is delegation done well.

---

## 8. Common mistakes / code smells

- **Pass-through noise.** A wrapper whose every method is
  `return this.#worker.x(...)` with no guard, sequencing, translation,
  or caching adds hops without value. Delete it or give it a job.
- **Duplicated worker state.** Caching channel/volume *in the remote*
  creates two sources of truth that desync at the first direct change.
  Read live through the worker, every time.
- **Guard-only delegation (worker unguarded).** Refusals that exist
  only in the delegator evaporate for direct callers. Workers protect
  their own invariants (Lesson 02) regardless of who forwards.
- **Back-calls home.** Workers invoking their delegator mid-work
  (cycles, surprise re-entry). One-way messages; reverse direction
  needs an explicit contract.
- **Long empty chains.** Delegator → delegator → delegator, each
  adding nothing. Trace with a sequence diagram; collapse the chain.
- **Swallowing worker errors.** Catching the worker's refusal and
  returning a friendly default silently hides failures. Translate
  wording if you must — never erase the failure.
- **Exposed workers.** A getter handing out the television lets
  callers bypass every remote guard. Keep the collaborator private
  (Lesson 05).

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. The TV is off; user presses channel-up on the remote. Who refuses,
   and was the TV asked?
   <details><summary>Answer</summary>The remote refuses with its
   user-level guard ("Turn the television on…"). The TV is never
   asked — delegation stops at the guard (fail-fast).</details>
2. What does the remote add beyond forwarding channel-up?
   <details><summary>Answer</summary>The on-guard with user-level
   wording, and returning the TV's live resulting channel. Without
   those, it would be pass-through noise.</details>
3. The volume was set to 77 directly on the TV. The remote's next
   volume-up returns 78, not 11. What does that prove?
   <details><summary>Answer</summary>The remote owns no volume copy;
   it reads live worker state through delegation every press. Single
   source of truth.</details>
4. Why must the TV *also* guard itself if the remote already does?
   <details><summary>Answer</summary>Direct callers bypass the remote.
   Worker invariants must hold regardless of entry point (Lesson 02
   encapsulation) — defense in depth, each layer honest.</details>
5. Small modification: add a "last channel" button. Where does the
   remembered channel live — remote or TV — and why?
   <details><summary>Answer</summary>Debatable, but the clean split:
   memory is interaction policy (remote) while channel state stays in
   the TV (remote stores previous value, delegates the set). Either
   way, exactly one owner per fact — name it before coding.</details>

Then do the exercise:
[01-cached-fetcher](./exercises/01-cached-fetcher.md) — delegation with
caching as the added value. Its complete reference solution is always
in [`solutions/`](../../../solutions/00-oop-foundations/06-delegation/01-cached-fetcher/README.md).

---

## 10. Further reading and references

- [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html)
  — private (`#`) fields holding the delegated-to worker
- [Sequence diagram notation](../../../reference/uml/sequence-diagrams.md)
  — tracing delegator → worker messages
- [Glossary](../../../docs/glossary/glossary.md) — delegation's neighbors:
  composition, dependency, coupling
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [05-composition](../05-composition/README.md)
- Next stage: [Stage 1 — Object-Oriented Thinking](../../01-object-oriented-design/01-object-oriented-thinking/README.md)

## Completion check

- [ ] I can explain delegation vs. bare forwarding in one paragraph.
- [ ] I can implement a delegator with guards over a guarded worker.
- [ ] I can trace a press in the sequence diagram, on and off.
- [ ] I ran the tests and can explain fail-fast/no-duplicated-state proofs.
- [ ] I reviewed pass-through and back-call smells.
- [ ] I completed the exercise without copying the remote solution.
