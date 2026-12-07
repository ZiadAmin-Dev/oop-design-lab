import type { Match } from "./match";
import type { MatchReportFormatter } from "./match-report-formatter";

/**
 * Stateless report generator holding NO formatter field.
 * A formatter arrives per call (dependency), is used, and forgotten.
 */
export class MatchReportGenerator {
  public generate(match: Match, formatter: MatchReportFormatter): string {
    if (match == null) {
      throw new Error("A match is required.");
    }

    if (formatter == null) {
      throw new Error("A match report formatter is required.");
    }

    return formatter.format(match);
  }
}
