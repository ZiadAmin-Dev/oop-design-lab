import { Student } from "./student";
import { Course } from "./course";

export type EnrollmentStatus = "enrolled" | "dropped";

/**
 * The link object that makes Student<->Course a real M:N.
 *
 * An Enrollment is not a bare edge between two lists — it carries
 * its own facts (term and an optional grade 0..1) and its own
 * lifecycle (enrolled -> dropped). Creating one links BOTH sides,
 * so neither student's nor course's view can drift from the other.
 */
export class Enrollment {
  #student: Student;
  #course: Course;
  #term: string;
  #status: EnrollmentStatus = "enrolled";
  #grade: number | undefined;

  constructor(student: Student, course: Course, term: string) {
    if (student == null) {
      throw new Error("A student is required.");
    }
    if (course == null) {
      throw new Error("A course is required.");
    }
    if (term.trim().length === 0) {
      throw new Error("Enrollment term must not be blank.");
    }

    this.#student = student;
    this.#course = course;
    this.#term = term.trim();

    // Complete the bidirectional links exactly once, at birth.
    student.registerEnrollment(this);
    course.registerEnrollment(this);
  }

  public get student(): Student {
    return this.#student;
  }

  public get course(): Course {
    return this.#course;
  }

  public get term(): string {
    return this.#term;
  }

  public get status(): EnrollmentStatus {
    return this.#status;
  }

  /** Cardinality 0..1: undefined until graded. */
  public get grade(): number | undefined {
    return this.#grade;
  }

  public get isActive(): boolean {
    return this.#status === "enrolled";
  }

  public setGrade(grade: number): void {
    if (this.#status !== "enrolled") {
      throw new Error("A dropped enrollment cannot be graded.");
    }

    if (!Number.isFinite(grade) || grade < 0 || grade > 100) {
      throw new RangeError("Grade must be a finite number between 0 and 100.");
    }

    this.#grade = grade;
  }

  public drop(): void {
    if (this.#status !== "enrolled") {
      throw new Error("This enrollment has already been dropped.");
    }
    this.#status = "dropped";
  }
}
