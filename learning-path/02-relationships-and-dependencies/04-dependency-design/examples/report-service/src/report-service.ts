import type { DataSource } from "./data-source";
import type { ReportFormatter } from "./report-formatter";
import type { ReportSender } from "./report-sender";

/**
 * The stable core of this lesson's dependency graph:
 *
 *   ReportService ──▶ DataSource (contract) ◀── StaticRowsDataSource
 *                 ──▶ ReportFormatter (contract) ◀── implementations
 *                 ──▶ ReportSender (contract) ◀── implementations
 *
 * Arrows point dependent → dependee. Volatile implementations
 * depend INWARD on small stable contracts; this service never
 * references a concrete class, a file format, or a channel.
 */
export class ReportService {
  #dataSource: DataSource;
  #formatter: ReportFormatter;
  #sender: ReportSender;

  constructor(dataSource: DataSource, formatter: ReportFormatter, sender: ReportSender) {
    if (dataSource == null) {
      throw new Error("A data source is required.");
    }
    if (formatter == null) {
      throw new Error("A report formatter is required.");
    }
    if (sender == null) {
      throw new Error("A report sender is required.");
    }

    this.#dataSource = dataSource;
    this.#formatter = formatter;
    this.#sender = sender;
  }

  /**
   * Fetches rows, formats, and sends — in that order, fail-fast:
   * a blank title or a throwing step stops all later steps.
   */
  public generateAndSend(title: string): string {
    const cleanTitle = title.trim();

    if (cleanTitle.length === 0) {
      throw new Error("Report title must not be blank.");
    }

    const rows = this.#dataSource.fetchRows();
    const report = this.#formatter.format(cleanTitle, rows);
    this.#sender.send(report);
    return report;
  }
}
