/**
 * Presentation contract: rows + title in, report text out.
 * One method is the whole dependency surface.
 */
export interface ReportFormatter {
  format(title: string, rows: readonly (readonly string[])[]): string;
}

/** Default formatter: title line, then comma-joined rows. */
export class PlainTextReportFormatter implements ReportFormatter {
  public format(title: string, rows: readonly (readonly string[])[]): string {
    const lines = [title, ...rows.map((row) => row.join(","))];
    return lines.join("\n");
  }
}
