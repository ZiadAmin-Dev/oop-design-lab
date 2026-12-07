import { describe, expect, it } from "vitest";
import { Student } from "../src/student";
import { GradeBook } from "../src/grade-book";
import { PlainTextReportFormatter } from "../src/report-formatter";
import { LogParentNotifier } from "../src/parent-notifier";
import { GradeService } from "../src/grade-service";

describe("Student (own grades expert)", () => {
  it("averages its own grades and starts at zero", () => {
    const student = new Student("Nadia");
    expect(student.average()).toBe(0);

    student.addGrade(80);
    student.addGrade(100);
    expect(student.average()).toBe(90);
    expect(student.gradeCount).toBe(2);
  });

  it.each([-1, 101, Number.NaN])("rejects score %s", (score) => {
    const student = new Student("Nadia");
    expect(() => student.addGrade(score)).toThrowError(RangeError);
    expect(student.gradeCount).toBe(0);
  });

  it("hands out grade copies callers cannot use to corrupt scores", () => {
    const student = new Student("Nadia");
    student.addGrade(90);

    (student.grades as number[]).push(0);

    expect(student.average()).toBe(90);
  });

  it("rejects a blank name", () => {
    expect(() => new Student("  ")).toThrowError(/must not be blank/);
  });
});

describe("GradeBook (collection expert)", () => {
  it("registers (creates) students and finds them", () => {
    const book = new GradeBook();
    const nadia = book.registerStudent("Nadia");

    expect(book.size).toBe(1);
    expect(book.findByName("nadia")).toBe(nadia);
    expect(book.findByName("missing")).toBeUndefined();
  });

  it("rejects duplicate names ignoring case", () => {
    const book = new GradeBook();
    book.registerStudent("Nadia");

    expect(() => book.registerStudent("nadia")).toThrowError(/already registered/);
    expect(book.size).toBe(1);
  });

  it("computes class average and honor roll from its students", () => {
    const book = new GradeBook();
    const nadia = book.registerStudent("Nadia");
    nadia.addGrade(90);
    nadia.addGrade(100);
    const omar = book.registerStudent("Omar");
    omar.addGrade(50);

    expect(book.classAverage()).toBeCloseTo((95 + 50) / 2);
    expect(book.honorRoll(90).map((s) => s.name)).toEqual(["Nadia"]);
    expect(() => book.honorRoll(101)).toThrowError(RangeError);
  });
});

describe("PlainTextReportFormatter (presentation only)", () => {
  it("formats name, grades, and average", () => {
    const student = new Student("Nadia");
    student.addGrade(80);
    student.addGrade(100);

    const text = new PlainTextReportFormatter().formatReport(student);

    expect(text).toContain("Report for Nadia");
    expect(text).toContain("Grades: 80, 100");
    expect(text).toContain("Average: 90.0");
  });
});

describe("GradeService (coordinator only)", () => {
  function setup() {
    const book = new GradeBook();
    const notifier = new LogParentNotifier();
    const service = new GradeService(book, new PlainTextReportFormatter(), notifier);
    return { book, notifier, service };
  }

  it("publishes a report and notifies exactly once with that text", () => {
    const { book, notifier, service } = setup();
    const nadia = book.registerStudent("Nadia");
    nadia.addGrade(95);

    const report = service.publishReportFor("Nadia");

    expect(report).toContain("Report for Nadia");
    expect(notifier.messages).toEqual([report]);
  });

  it("throws for unknown students without notifying", () => {
    const { notifier, service } = setup();

    expect(() => service.publishReportFor("Ghost")).toThrowError(/No student named/);
    expect(notifier.messages).toEqual([]);
  });

  it("runs unchanged with fake formatter and notifier collaborators", () => {
    const book = new GradeBook();
    book.registerStudent("Nadia");
    const sent: string[] = [];
    const service = new GradeService(
      book,
      { formatReport: () => "FAKE-REPORT" },
      { notify: (message) => sent.push(message) },
    );

    expect(service.publishReportFor("Nadia")).toBe("FAKE-REPORT");
    expect(sent).toEqual(["FAKE-REPORT"]);
  });

  it("rejects missing collaborators at construction", () => {
    expect(
      () =>
        new GradeService(
          null as unknown as GradeBook,
          new PlainTextReportFormatter(),
          new LogParentNotifier(),
        ),
    ).toThrowError(/grade book is required/);
  });
});
