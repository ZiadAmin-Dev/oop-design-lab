import type { Enrollment } from "./enrollment";

/**
 * A student: one side of the M:N enrollment relationship.
 * Cardinality: one student has 0..* enrollments over a lifetime;
 * each enrollment belongs to exactly one student.
 */
export class Student {
  #studentId: string;
  #name: string;
  #enrollments: Enrollment[] = [];

  constructor(studentId: string, name: string) {
    if (studentId.trim().length === 0) {
      throw new Error("Student id must not be blank.");
    }
    if (name.trim().length === 0) {
      throw new Error("Student name must not be blank.");
    }

    this.#studentId = studentId.trim();
    this.#name = name.trim();
  }

  public get studentId(): string {
    return this.#studentId;
  }

  public get name(): string {
    return this.#name;
  }

  /** Fresh copy of this student's enrollments (objects shared on purpose). */
  public get enrollments(): readonly Enrollment[] {
    return [...this.#enrollments];
  }

  public get activeEnrollments(): readonly Enrollment[] {
    return this.#enrollments.filter((enrollment) => enrollment.isActive);
  }

  /** Called by Enrollment's constructor to complete the link. */
  public registerEnrollment(enrollment: Enrollment): void {
    if (!this.#enrollments.includes(enrollment)) {
      this.#enrollments.push(enrollment);
    }
  }
}
