import { describe, expect, it } from "vitest";
import { Student } from "../src/student";
import { Course } from "../src/course";
import { Enrollment } from "../src/enrollment";
import { EnrollmentService } from "../src/enrollment-service";

const nadia = () => new Student("S-1", "Nadia");
const omar = () => new Student("S-2", "Omar");
const math = (capacity = 2) => new Course("MATH101", "Calculus", capacity);
const physics = () => new Course("PHYS101", "Mechanics", 30);

describe("Student and Course facts", () => {
  it("validate identity fields", () => {
    expect(() => new Student(" ", "Nadia")).toThrowError(/must not be blank/);
    expect(() => new Student("S-1", "")).toThrowError(/must not be blank/);
    expect(() => new Course(" ", "Calculus", 30)).toThrowError(/must not be blank/);
  });

  it("validate positive whole capacities", () => {
    expect(() => new Course("MATH101", "Calculus", 0)).toThrowError(RangeError);
    expect(() => new Course("MATH101", "Calculus", 1.5)).toThrowError(RangeError);
    expect(() => new Course("MATH101", "Calculus", -3)).toThrowError(RangeError);
  });
});

describe("M:N enrollment through the service", () => {
  it("links both sides at creation and reads both ways", () => {
    const service = new EnrollmentService();
    const student = nadia();
    const course = math();

    const enrollment = service.enroll(student, course, "2026-Fall");

    expect(enrollment.student).toBe(student);
    expect(enrollment.course).toBe(course);
    expect(student.enrollments).toEqual([enrollment]);
    expect(course.enrollments).toEqual([enrollment]);
    expect(service.studentsOf(course)).toEqual([student]);
    expect(service.coursesOf(student)).toEqual([course]);
  });

  it("lets one student take many courses and one course hold many students", () => {
    const service = new EnrollmentService();
    const student = nadia();
    const maths = math();
    service.enroll(student, maths, "2026-Fall");
    service.enroll(student, physics(), "2026-Fall");
    service.enroll(omar(), maths, "2026-Fall");

    expect(service.coursesOf(student)).toHaveLength(2);
    expect(service.studentsOf(maths)).toHaveLength(2);
  });

  it("rejects a duplicate active enrollment for the same triple", () => {
    const service = new EnrollmentService();
    const student = nadia();
    const course = math();
    service.enroll(student, course, "2026-Fall");

    expect(() => service.enroll(student, course, "2026-Fall")).toThrowError(
      /already enrolled/,
    );

    // A different term is a different enrollment: allowed.
    const nextTerm = service.enroll(student, course, "2027-Spring");
    expect(nextTerm.term).toBe("2027-Spring");
  });

  it("enforces capacity: the seat that would overflow is refused", () => {
    const service = new EnrollmentService();
    const course = math(2);
    service.enroll(nadia(), course, "2026-Fall");
    service.enroll(omar(), course, "2026-Fall");

    expect(course.hasOpenSeat).toBe(false);
    expect(course.enrolledCount).toBe(2);
    expect(() =>
      service.enroll(new Student("S-3", "Salwa"), course, "2026-Fall"),
    ).toThrowError(/is full/);
    expect(course.enrolledCount).toBe(2); // unchanged after refusal
  });
});

describe("Enrollment lifecycle and the optional grade (0..1)", () => {
  it("starts ungraded; grading is optional and repeatable while enrolled", () => {
    const service = new EnrollmentService();
    const enrollment = service.enroll(nadia(), math(), "2026-Fall");

    expect(enrollment.grade).toBeUndefined();
    enrollment.setGrade(88);
    expect(enrollment.grade).toBe(88);
    enrollment.setGrade(91); // correction while enrolled
    expect(enrollment.grade).toBe(91);
  });

  it("rejects out-of-range grades", () => {
    const service = new EnrollmentService();
    const enrollment = service.enroll(nadia(), math(), "2026-Fall");

    expect(() => enrollment.setGrade(-1)).toThrowError(RangeError);
    expect(() => enrollment.setGrade(101)).toThrowError(RangeError);
    expect(() => enrollment.setGrade(Number.NaN)).toThrowError(RangeError);
    expect(enrollment.grade).toBeUndefined();
  });

  it("drops terminally: no grading, no second drop, seat frees up", () => {
    const service = new EnrollmentService();
    const course = math(1);
    const student = nadia();
    service.enroll(student, course, "2026-Fall");

    service.drop(student, course, "2026-Fall");

    const dropped = student.enrollments[0]!;
    expect(dropped.status).toBe("dropped");
    expect(dropped.isActive).toBe(false);
    expect(course.enrolledCount).toBe(0);
    expect(course.hasOpenSeat).toBe(true);
    expect(() => dropped.setGrade(50)).toThrowError(/dropped/);
    expect(() => dropped.drop()).toThrowError(/already been dropped/);

    // The freed seat can be taken (same triple, new Enrollment object):
    const again = service.enroll(student, course, "2026-Fall");
    expect(again).not.toBe(dropped);
    expect(course.enrolledCount).toBe(1);
  });

  it("service.drop refuses unknown triples without touching state", () => {
    const service = new EnrollmentService();
    const student = nadia();
    const course = math();
    service.enroll(student, course, "2026-Fall");

    expect(() => service.drop(student, course, "2099-Spring")).toThrowError(
      /No active enrollment/,
    );
    expect(course.enrolledCount).toBe(1);
  });
});

describe("Enrollment construction guards", () => {
  it("rejects null student/course and blank terms before linking either side", () => {
    const student = nadia();
    const course = math();

    expect(() =>
      new Enrollment(null as unknown as Student, course, "2026-Fall"),
    ).toThrowError(/student is required/);
    expect(() =>
      new Enrollment(student, null as unknown as Course, "2026-Fall"),
    ).toThrowError(/course is required/);
    expect(() => new Enrollment(student, course, " ")).toThrowError(
      /must not be blank/,
    );

    // Failed constructions linked nothing on either side:
    expect(student.enrollments).toEqual([]);
    expect(course.enrollments).toEqual([]);
  });
});
