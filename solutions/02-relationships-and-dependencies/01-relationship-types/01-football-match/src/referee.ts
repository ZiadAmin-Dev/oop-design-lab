import type { Match } from "./match";

/**
 * A referee: ASSOCIATED bidirectionally with matches.
 * Referees exist independently; assignReferee keeps both sides
 * (match.referee, referee.matches) consistent.
 */
export class Referee {
  #name: string;
  #matches: Match[] = [];

  constructor(name: string) {
    if (name.trim().length === 0) {
      throw new Error("Referee name must not be blank.");
    }
    this.#name = name.trim();
  }

  public get name(): string {
    return this.#name;
  }

  public get matches(): readonly Match[] {
    return [...this.#matches];
  }

  /** Called by Match.assignReferee to complete the link. */
  public registerMatch(match: Match): void {
    if (!this.#matches.includes(match)) {
      this.#matches.push(match);
    }
  }
}
