import { Student } from "./student";
import { Course } from "./course";
import { Enrollment } from "./enrollment";

/**
 * Enrollment coordinator: the ONLY place enrollments are created.
 *
 * Enforces the cardinalities the diagram promises:
 * - capacity: a course seat count never exceeds its capacity;
 * - uniqueness: at most one ACTIVE enrollment per
 *   (student, course, term) — a dropped one may be replaced;
 * - both sides linked, by Enrollment's constructor.
 */
export class EnrollmentService {
  #enrollments: Enrollment[] = [];

  public enroll(student: Student, course: Course, term: string): Enrollment {
    if (student == null) {
      throw new Error("A student is required.");
    }
    if (course == null) {
      throw new Error("A course is required.");
    }
    if (term.trim().length === 0) {
      throw new Error("Enrollment term must not be blank.");
    }

    const cleanTerm = term.trim();

    const duplicate = course.activeEnrollments.some(
      (enrollment) =>
        enrollment.student === student && enrollment.term === cleanTerm,
    );

    if (duplicate) {
      throw new Error(
        `Student "${student.studentId}" is already enrolled in "${course.code}" for ${cleanTerm}.`,
      );
    }

    if (!course.hasOpenSeat) {
      throw new Error(`Course "${course.code}" is full (capacity ${course.capacity}).`);
    }

    const enrollment = new Enrollment(student, course, cleanTerm);
    this.#enrollments.push(enrollment);
    return enrollment;
  }

  /** Drops the active enrollment for a student/course/term triple. */
  public drop(student: Student, course: Course, term: string): void {
    const enrollment = course.activeEnrollments.find(
      (candidate) =>
        candidate.student === student && candidate.term === term.trim(),
    );

    if (enrollment === undefined) {
      throw new Error("No active enrollment matches that student, course, and term.");
    }

    enrollment.drop();
  }

  /** Students actively enrolled in a course (the M:N read one way). */
  public studentsOf(course: Course): readonly Student[] {
    return course.activeEnrollments.map((enrollment) => enrollment.student);
  }

  /** Courses a student is actively enrolled in (the M:N read the other way). */
  public coursesOf(student: Student): readonly Course[] {
    return student.activeEnrollments.map((enrollment) => enrollment.course);
  }

  public get enrollmentCount(): number {
    return this.#enrollments.length;
  }
}
