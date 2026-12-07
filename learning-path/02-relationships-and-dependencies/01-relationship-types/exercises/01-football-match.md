# Exercise: Football Match

Apply Stage 2 Lesson 01 in a new domain. A complete reference solution
is always provided under
[`solutions/`](../../../../solutions/02-relationships-and-dependencies/01-relationship-types/01-football-match/README.md)
— compare your classification and tests against it.

## Roadmap location

- **Stage / topic:** 2 — Relationships & Dependencies / 01 Relationship Types
- **Prerequisites:** [Lesson 01 — Relationship Types](../README.md)
- **Reference pages:**
  [class diagram notation](../../../../reference/uml/class-diagrams.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — classify every link before coding

A league manages players, referees, and matches:

> Players exist in a registry before any match. A match records goal
> events as they happen; an event outside its match is meaningless.
> One referee officiates each match, and a referee's match list must
> agree with the matches' referee. After the final whistle, a report
> is produced by formatting the match — today's formatter is plain
> text, tomorrow's may be anything.

## Requirements

First, classify each pair with the lesson's decision flowchart
(is-a? owned lifecycle? held? used per call? none?), then implement:

- `Player(name, shirtNumber)`: validated facts; independent lifecycle;
- `PlayerRegistry`: **aggregation** — register (duplicate names rejected
  case-insensitively), find, remove (returned player still usable),
  copy-out `players`;
- `Match(homeTeam, awayTeam)`: distinct teams;
  **composition** — `recordGoal(team, scorerName, minute)` creates
  owned events (minute whole 0–90), `events` snapshots are copies,
  `homeGoals`/`awayGoals` computed;
- `Referee(name)` ↔ `Match`: **bidirectional association** —
  `assignReferee` one-per-match, idempotent for the same referee,
  second different referee refused; both sides stay consistent;
- `MatchReportGenerator.generate(match, formatter)`: **dependency** —
  stateless, formatter per call; `PlainTextMatchFormatter` default
  (scoreline, goal list, referee line when assigned).

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- Events are never constructible by callers; no public event lists.
- No formatter field on the generator, ever.

## Your tasks

1. Write the classification table (pair → type → lifecycle sentence)
   before any class code.
2. `Player` + registry aggregation proofs (removal survival).
3. `Match` composition: event guards + snapshot isolation tests.
4. Referee link: both-sides consistency + steal refusal tests.
5. Generator dependency: two formatters, consecutive calls, no state.
6. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Classification table exists with a lifecycle sentence per link.
- [ ] Removed player is the same usable object; registry copy is safe.
- [ ] Events are snapshots; mutating them cannot change the score.
- [ ] Referee link is bidirectional, idempotent, steal-proof.
- [ ] Generator carries no formatter state between calls.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — deletion test first</summary>

Delete the match: events meaningless (composition). Delete the
registry: players keep existing (aggregation). One question per link.
</details>

<details>
<summary>Hint 2 — events are internal</summary>

Keep the event type unexported; `recordGoal` is the only Creator.
Callers receive snapshot views (copies).
</details>

<details>
<summary>Hint 3 — link maintenance home</summary>

`assignReferee` sets match→referee and registers back — guarded
for same-referee no-op and different-referee refusal.
</details>

<details>
<summary>Hint 4 — per-call means per-call</summary>

If your generator class has a formatter field, it is association,
not dependency. Constructor takes nothing.
</details>

## Suggested tests

- Behavior to prove: removal survival; snapshot isolation; link consistency.
- Edge cases: minute −1/91/1.5, same home/away team, blank scorer,
  second-referee refusal, null formatter/match.

## Reflection

- Which pair did you initially misclassify, and which test question
  corrected it?
- Where would a *dependency* turn into an *association* if the
  formatter became a permanent house style? How would you draw it?
- What multiplicity did you leave undrawn or unenforced — honestly?

## Reference solution

Always provided: [Football Match reference solution](../../../../solutions/02-relationships-and-dependencies/01-relationship-types/01-football-match/README.md)
— `solutions/02-relationships-and-dependencies/01-relationship-types/01-football-match/`
with its own `package.json`, `src/player.ts`, `src/player-registry.ts`,
`src/referee.ts`, `src/match.ts`, `src/match-report-formatter.ts`,
`src/match-report-generator.ts`, and `tests/football-match.test.ts`
(13 tests passing, typecheck clean).
