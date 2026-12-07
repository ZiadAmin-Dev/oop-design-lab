import type { Student } from "./student";

/**
 * Presentation contract: turn a student into report text.
 * Formatting knowledge lives here only — students never format.
 */
export interface ReportFormatter {
  formatReport(student: Student): string;
}

/** Default formatter: plain-text report card. */
export class PlainTextReportFormatter implements ReportFormatter {
  public formatReport(student: Student): string {
    const gradeList =
      student.grades.length === 0
        ? "(no grades yet)"
        : student.grades.join(", ");

    return [
      `Report for ${student.name}`,
      `Grades: ${gradeList}`,
      `Average: ${student.average().toFixed(1)}`,
    ].join("\n");
  }
}
