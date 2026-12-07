import type { Enrollment } from "./enrollment";

/**
 * A course: the other side of the M:N relationship, with a capacity.
 *
 * Cardinality: one course has 0..* enrollments (bounded by capacity);
 * each enrollment belongs to exactly one course.
 */
export class Course {
  #code: string;
  #title: string;
  #capacity: number;
  #enrollments: Enrollment[] = [];

  constructor(code: string, title: string, capacity: number) {
    if (code.trim().length === 0) {
      throw new Error("Course code must not be blank.");
    }
    if (title.trim().length === 0) {
      throw new Error("Course title must not be blank.");
    }
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new RangeError("Course capacity must be a positive whole number.");
    }

    this.#code = code.trim();
    this.#title = title.trim();
    this.#capacity = capacity;
  }

  public get code(): string {
    return this.#code;
  }

  public get title(): string {
    return this.#title;
  }

  public get capacity(): number {
    return this.#capacity;
  }

  /** Fresh copy of every enrollment ever made in this course. */
  public get enrollments(): readonly Enrollment[] {
    return [...this.#enrollments];
  }

  public get activeEnrollments(): readonly Enrollment[] {
    return this.#enrollments.filter((enrollment) => enrollment.isActive);
  }

  public get enrolledCount(): number {
    return this.activeEnrollments.length;
  }

  public get hasOpenSeat(): boolean {
    return this.enrolledCount < this.#capacity;
  }

  /** Called by Enrollment's constructor to complete the link. */
  public registerEnrollment(enrollment: Enrollment): void {
    if (!this.#enrollments.includes(enrollment)) {
      this.#enrollments.push(enrollment);
    }
  }
}
