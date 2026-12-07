/**
 * One student. Cohesive job: own name and grades, guard them,
 * and answer the average — the Information Expert on own scores.
 * Knows nothing of classes, reports, or parents.
 */
export class Student {
  #name: string;
  #grades: number[] = [];

  constructor(name: string) {
    if (name.trim().length === 0) {
      throw new Error("Student name must not be blank.");
    }
    this.#name = name.trim();
  }

  public get name(): string {
    return this.#name;
  }

  /** Fresh copy of the recorded grades. */
  public get grades(): readonly number[] {
    return [...this.#grades];
  }

  public get gradeCount(): number {
    return this.#grades.length;
  }

  public addGrade(score: number): void {
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      throw new RangeError("Grade score must be a finite number between 0 and 100.");
    }
    this.#grades.push(score);
  }

  /** Mean of recorded grades; 0 when no grades exist yet. */
  public average(): number {
    if (this.#grades.length === 0) {
      return 0;
    }
    const sum = this.#grades.reduce((total, score) => total + score, 0);
    return sum / this.#grades.length;
  }
}
