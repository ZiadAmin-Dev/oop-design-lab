import type { GradeBook } from "./grade-book";
import type { ReportFormatter } from "./report-formatter";
import type { ParentNotifier } from "./parent-notifier";

/**
 * Publish-a-report workflow coordinator. Sequencing only:
 * find the student -> format the report -> notify the parent ->
 * return the report. Stores no students, computes no averages,
 * formats nothing itself.
 */
export class GradeService {
  #gradeBook: GradeBook;
  #formatter: ReportFormatter;
  #notifier: ParentNotifier;

  constructor(
    gradeBook: GradeBook,
    formatter: ReportFormatter,
    notifier: ParentNotifier,
  ) {
    if (gradeBook == null) {
      throw new Error("A grade book is required.");
    }
    if (formatter == null) {
      throw new Error("A report formatter is required.");
    }
    if (notifier == null) {
      throw new Error("A parent notifier is required.");
    }

    this.#gradeBook = gradeBook;
    this.#formatter = formatter;
    this.#notifier = notifier;
  }

  /** Publishes one student's report and returns its text. */
  public publishReportFor(studentName: string): string {
    const student = this.#gradeBook.findByName(studentName);

    if (student === undefined) {
      throw new Error(`No student named "${studentName.trim()}" is registered.`);
    }

    const report = this.#formatter.formatReport(student);
    this.#notifier.notify(report);
    return report;
  }
}
