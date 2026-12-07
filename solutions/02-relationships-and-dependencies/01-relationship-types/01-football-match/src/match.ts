import type { Referee } from "./referee";

export type ScoringTeam = "home" | "away";

/** Snapshot of one goal event, handed to callers as a copy. */
export interface MatchEventView {
  readonly team: ScoringTeam;
  readonly scorerName: string;
  readonly minute: number;
}

interface MatchEvent {
  team: ScoringTeam;
  scorerName: string;
  minute: number;
}

/**
 * One football match.
 *
 * - COMPOSITION: goal events are created only by recordGoal, owned
 *   by this match, and handed out as copies. No event exists
 *   independently of its match.
 * - ASSOCIATION: exactly one referee may be assigned; the link is
 *   maintained bidirectionally with Referee.
 */
export class Match {
  #homeTeam: string;
  #awayTeam: string;
  #events: MatchEvent[] = [];
  #referee: Referee | undefined;

  constructor(homeTeam: string, awayTeam: string) {
    if (homeTeam.trim().length === 0) {
      throw new Error("Home team name must not be blank.");
    }

    if (awayTeam.trim().length === 0) {
      throw new Error("Away team name must not be blank.");
    }

    if (homeTeam.trim().toLowerCase() === awayTeam.trim().toLowerCase()) {
      throw new Error("Home and away teams must differ.");
    }

    this.#homeTeam = homeTeam.trim();
    this.#awayTeam = awayTeam.trim();
  }

  public get homeTeam(): string {
    return this.#homeTeam;
  }

  public get awayTeam(): string {
    return this.#awayTeam;
  }

  public get referee(): Referee | undefined {
    return this.#referee;
  }

  /** Defensive snapshots of this match's own goal events. */
  public get events(): readonly MatchEventView[] {
    return this.#events.map((event) => ({ ...event }));
  }

  public get homeGoals(): number {
    return this.#events.filter((event) => event.team === "home").length;
  }

  public get awayGoals(): number {
    return this.#events.filter((event) => event.team === "away").length;
  }

  /** Creates and records a goal event owned by this match. */
  public recordGoal(team: ScoringTeam, scorerName: string, minute: number): void {
    if (team !== "home" && team !== "away") {
      throw new Error('Scoring team must be "home" or "away".');
    }

    if (scorerName.trim().length === 0) {
      throw new Error("Scorer name must not be blank.");
    }

    if (!Number.isInteger(minute) || minute < 0 || minute > 90) {
      throw new RangeError("Goal minute must be a whole number between 0 and 90.");
    }

    this.#events.push({ team, scorerName: scorerName.trim(), minute });
  }

  /** Links a referee bidirectionally; one referee per match. */
  public assignReferee(referee: Referee): void {
    if (referee == null) {
      throw new Error("A referee is required.");
    }

    if (this.#referee === referee) {
      return;
    }

    if (this.#referee !== undefined) {
      throw new Error("This match already has a referee.");
    }

    this.#referee = referee;
    referee.registerMatch(this);
  }
}
