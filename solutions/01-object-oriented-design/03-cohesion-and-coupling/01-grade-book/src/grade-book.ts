import { Student } from "./student";

/**
 * The class collection. Cohesive job: register students (Creator,
 * duplicate-safe), find them, and answer whole-class questions
 * (class average, honor roll) from the data it owns.
 */
export class GradeBook {
  #students: Student[] = [];

  public registerStudent(name: string): Student {
    const student = new Student(name);

    const duplicate = this.#students.some(
      (existing) => existing.name.toLowerCase() === student.name.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`A student named "${student.name}" is already registered.`);
    }

    this.#students.push(student);
    return student;
  }

  public get size(): number {
    return this.#students.length;
  }

  /** Fresh array of students (objects shared on purpose). */
  public get students(): readonly Student[] {
    return [...this.#students];
  }

  public findByName(name: string): Student | undefined {
    const cleanName = name.trim().toLowerCase();
    return this.#students.find(
      (student) => student.name.toLowerCase() === cleanName,
    );
  }

  /** Mean of student averages; 0 for an empty grade book. */
  public classAverage(): number {
    if (this.#students.length === 0) {
      return 0;
    }

    const sum = this.#students.reduce(
      (total, student) => total + student.average(),
      0,
    );
    return sum / this.#students.length;
  }

  public honorRoll(minimumAverage: number): readonly Student[] {
    if (
      !Number.isFinite(minimumAverage) ||
      minimumAverage < 0 ||
      minimumAverage > 100
    ) {
      throw new RangeError("Minimum average must be between 0 and 100.");
    }

    return this.#students.filter(
      (student) => student.average() >= minimumAverage,
    );
  }
}
