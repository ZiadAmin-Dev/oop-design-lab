import type { Match } from "./match";

/**
 * Presentation contract used per-call by MatchReportGenerator:
 * a DEPENDENCY (Uses-A), never a held collaborator.
 */
export interface MatchReportFormatter {
  format(match: Match): string;
}

/** Default formatter: scoreline plus goal list from match views. */
export class PlainTextMatchFormatter implements MatchReportFormatter {
  public format(match: Match): string {
    const rows = [`${match.homeTeam} ${match.homeGoals} - ${match.awayGoals} ${match.awayTeam}`];

    for (const event of match.events) {
      rows.push(`${event.minute}' ${event.scorerName} (${event.team})`);
    }

    if (match.referee !== undefined) {
      rows.push(`Referee: ${match.referee.name}`);
    }

    return rows.join("\n");
  }
}
