# Exercise: Media Players

Apply Stage 3 Lesson 05 (ISP) in a new domain. A complete reference
solution is always provided under
[`solutions/`](../../../../solutions/03-design-principles/05-solid-isp/01-media-players/README.md)
— compare your role contracts and tests against it.

## Roadmap location

- **Stage / topic:** 3 — Design Principles / 05 ISP (Interface Segregation)
- **Prerequisites:** [Lesson 05 — ISP](../README.md)
- **Reference pages:**
  [SOLID](../../../../reference/design-principles/solid.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — the fat media device

`MediaDevice` promises play, record, and stream on every device.
The living-room vinyl player must stub `record()` and `stream()`;
the podcast recorder throws on `stream()`; the playback-only app
depends on recording APIs it will never call. Adding “download”
next quarter would force edits into every device and client.

## Requirements

Segregate by client role (plus tests):

- Role contracts, one promise each: `Playable.play(track)`,
  `Recordable.record(minutes)`, `Streamable.stream(channel)`;
- `VinylPlayer` implements `Playable` only (blank tracks refused);
- `PodcastRecorder` implements `Playable + Recordable`
  (minutes validated finite `> 0`);
- `SmartSpeaker` implements `Playable + Streamable`
  (blank channels refused);
- `PlaybackService(player: Playable)` and
  `RecordingService(recorder: Recordable)`: null-guarded,
  validate-before-delegating, each depending on exactly one role.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No fat interface, no optional methods, no stub implementations.
- A vinyl player must be *unusable* where recording is required —
  by construction (types), not by runtime surprises.

## Your tasks

1. List the fat interface's forced stubs/throws first — that list is
   your segregation map.
2. Role contracts + shared track validation.
3. Three devices with honest role sets; assert absence of members
   where a role was not signed.
4. Two single-role services driven by literal fakes.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Vinyl player satisfies `Playable` and exposes no record/stream.
- [ ] Podcast recorder serves playback + recording through separate refs.
- [ ] Smart speaker serves playback + streaming through separate refs.
- [ ] Services validate before delegating (fake logs empty on bad input).
- [ ] Null collaborators rejected at construction.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — cut by client job</summary>

Playback client needs `play`; recording client needs `record`.
Those two jobs define two contracts — devices sign what they can do.
</details>

<details>
<summary>Hint 2 — absence is a feature</summary>

Assert `"record" in vinylPlayer === false` in a test: honest partial
implementation is provable, not just intended.
</details>

<details>
<summary>Hint 3 — one shared guard</summary>

Track/channel blank checks belong in one validation helper reused by
every implementation — uniform refusals, single home.
</details>

<details>
<summary>Hint 4 — fakes are one method</summary>

Literal `{ play: ... }` / `{ record: ... }` objects drive the services
unchanged — proof the surface is exactly one method wide.
</details>

## Suggested tests

- Behavior to prove: each device's outputs through role references.
- Edge cases: blank track/channel, zero/negative/NaN minutes,
  member-absence assertions, null construction.

## Reflection

- Which method on the fat interface forced the worst stub?
- Where would a “downloadable” role attach without touching vinyl code?
- Name a case in this domain where one fat contract *would* be honest —
  and the evidence that would justify keeping it.

## Reference solution

Always provided: [Media Players reference solution](../../../../solutions/03-design-principles/05-solid-isp/01-media-players/README.md)
— `solutions/03-design-principles/05-solid-isp/01-media-players/`
with its own `package.json`, `src/playable.ts`, `src/recordable.ts`,
`src/streamable.ts`, `src/vinyl-player.ts`, `src/podcast-recorder.ts`,
`src/smart-speaker.ts`, `src/playback-service.ts`,
`src/recording-service.ts`, `src/validation.ts`, and
`tests/media-players.test.ts` (11 tests passing, typecheck clean).
