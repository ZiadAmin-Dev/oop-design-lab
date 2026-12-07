import { describe, expect, it } from "vitest";
import { Player } from "../src/player";
import { PlayerRegistry } from "../src/player-registry";
import { Referee } from "../src/referee";
import { Match } from "../src/match";
import { PlainTextMatchFormatter, type MatchReportFormatter } from "../src/match-report-formatter";
import { MatchReportGenerator } from "../src/match-report-generator";

describe("Player", () => {
  it("holds a validated name and shirt number", () => {
    const player = new Player("Nadia", 10);
    expect(player.name).toBe("Nadia");
    expect(player.shirtNumber).toBe(10);
  });

  it("rejects blank names and invalid shirt numbers", () => {
    expect(() => new Player(" ", 10)).toThrowError(/must not be blank/);
    expect(() => new Player("Nadia", 0)).toThrowError(RangeError);
    expect(() => new Player("Nadia", 100)).toThrowError(RangeError);
    expect(() => new Player("Nadia", 1.5)).toThrowError(RangeError);
  });
});

describe("PlayerRegistry (aggregation)", () => {
  it("registers and finds players; duplicates rejected", () => {
    const registry = new PlayerRegistry();
    const nadia = new Player("Nadia", 10);
    registry.registerPlayer(nadia);

    expect(registry.findByName("nadia")).toBe(nadia);
    expect(() => registry.registerPlayer(new Player("NADIA", 7))).toThrowError(
      /already registered/,
    );
  });

  it("removing a player leaves the player alive and usable (aggregation proof)", () => {
    const registry = new PlayerRegistry();
    const nadia = new Player("Nadia", 10);
    registry.registerPlayer(nadia);

    const removed = registry.removePlayer("Nadia");

    expect(removed).toBe(nadia);
    expect(removed?.name).toBe("Nadia");
    expect(registry.size).toBe(0);
    expect(registry.removePlayer("Nadia")).toBeUndefined();
  });

  it("hands out a fresh players array callers cannot corrupt", () => {
    const registry = new PlayerRegistry();
    registry.registerPlayer(new Player("Nadia", 10));

    (registry.players as Player[]).push(new Player("Fake", 99));

    expect(registry.size).toBe(1);
  });
});

describe("Match composition (owned goal events)", () => {
  it("records goals, computes the score, and snapshots events as copies", () => {
    const match = new Match("Cairo FC", "Alex SC");
    match.recordGoal("home", "Nadia", 12);
    match.recordGoal("away", "Omar", 44);
    match.recordGoal("home", "Nadia", 88);

    expect(match.homeGoals).toBe(2);
    expect(match.awayGoals).toBe(1);
    expect(match.events).toEqual([
      { team: "home", scorerName: "Nadia", minute: 12 },
      { team: "away", scorerName: "Omar", minute: 44 },
      { team: "home", scorerName: "Nadia", minute: 88 },
    ]);

    (match.events as unknown as { minute: number }[])[0]!.minute = 1;
    expect(match.events[0]!.minute).toBe(12); // copy proven
  });

  it("validates teams, scorer, and minute before recording anything", () => {
    expect(() => new Match("Same", "same")).toThrowError(/must differ/);
    expect(() => new Match(" ", "Alex SC")).toThrowError(/must not be blank/);

    const match = new Match("Cairo FC", "Alex SC");
    expect(() => match.recordGoal("home", " ", 10)).toThrowError(/must not be blank/);
    expect(() => match.recordGoal("home", "Nadia", -1)).toThrowError(RangeError);
    expect(() => match.recordGoal("home", "Nadia", 91)).toThrowError(RangeError);
    expect(() => match.recordGoal("home", "Nadia", 1.5)).toThrowError(RangeError);
    expect(match.events).toEqual([]);
  });
});

describe("Match <-> Referee association (bidirectional)", () => {
  it("assignReferee links both sides exactly once", () => {
    const match = new Match("Cairo FC", "Alex SC");
    const referee = new Referee("Karim");

    match.assignReferee(referee);
    match.assignReferee(referee); // same referee: no-op

    expect(match.referee).toBe(referee);
    expect(referee.matches).toEqual([match]);
  });

  it("refuses a second, different referee and keeps the first link", () => {
    const match = new Match("Cairo FC", "Alex SC");
    const karim = new Referee("Karim");
    const salwa = new Referee("Salwa");
    match.assignReferee(karim);

    expect(() => match.assignReferee(salwa)).toThrowError(/already has a referee/);
    expect(match.referee).toBe(karim);
    expect(salwa.matches).toEqual([]);
  });

  it("validates referee names and null assignment", () => {
    expect(() => new Referee(" ")).toThrowError(/must not be blank/);
    const match = new Match("Cairo FC", "Alex SC");
    expect(() => match.assignReferee(null as unknown as Referee)).toThrowError(
      /referee is required/,
    );
  });
});

describe("MatchReportGenerator (dependency, not a held collaborator)", () => {
  it("formats the match including referee when assigned", () => {
    const match = new Match("Cairo FC", "Alex SC");
    match.recordGoal("home", "Nadia", 12);
    match.assignReferee(new Referee("Karim"));

    const text = new MatchReportGenerator().generate(
      match,
      new PlainTextMatchFormatter(),
    );

    expect(text).toContain("Cairo FC 1 - 0 Alex SC");
    expect(text).toContain("12' Nadia (home)");
    expect(text).toContain("Referee: Karim");
  });

  it("accepts a different formatter on the next call (no carried state)", () => {
    const match = new Match("Cairo FC", "Alex SC");
    const generator = new MatchReportGenerator();
    const fake: MatchReportFormatter = { format: () => "FAKE-REPORT" };

    expect(generator.generate(match, new PlainTextMatchFormatter())).toContain("0 - 0");
    expect(generator.generate(match, fake)).toBe("FAKE-REPORT");
    expect(generator.generate(match, new PlainTextMatchFormatter())).toContain("0 - 0");
  });

  it("rejects null match/formatter at call time", () => {
    const generator = new MatchReportGenerator();
    const match = new Match("Cairo FC", "Alex SC");

    expect(() =>
      generator.generate(null as unknown as Match, new PlainTextMatchFormatter()),
    ).toThrowError(/match is required/);
    expect(() =>
      generator.generate(match, null as unknown as MatchReportFormatter),
    ).toThrowError(/formatter is required/);
  });
});
