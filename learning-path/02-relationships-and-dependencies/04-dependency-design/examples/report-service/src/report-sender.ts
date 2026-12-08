/**
 * Delivery contract: send one finished report.
 * Channels (log, email, webhook...) vary behind this surface.
 */
export interface ReportSender {
  send(report: string): void;
}

/** Default sender used here: records reports in a log. */
export class LogReportSender implements ReportSender {
  #sentReports: string[] = [];

  public send(report: string): void {
    this.#sentReports.push(report);
  }

  /** Fresh copy of every report sent, in order. */
  public get sentReports(): readonly string[] {
    return [...this.#sentReports];
  }
}
