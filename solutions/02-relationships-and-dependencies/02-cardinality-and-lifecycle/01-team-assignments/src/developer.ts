import type { Assignment } from "./assignment";

/**
 * A developer: one side of the Developer<->Project M:N.
 * Cardinality: 0..* assignments; each assignment belongs to
 * exactly one developer.
 */
export class Developer {
  #developerId: string;
  #name: string;
  #assignments: Assignment[] = [];

  constructor(developerId: string, name: string) {
    if (developerId.trim().length === 0) {
      throw new Error("Developer id must not be blank.");
    }
    if (name.trim().length === 0) {
      throw new Error("Developer name must not be blank.");
    }

    this.#developerId = developerId.trim();
    this.#name = name.trim();
  }

  public get developerId(): string {
    return this.#developerId;
  }

  public get name(): string {
    return this.#name;
  }

  public get assignments(): readonly Assignment[] {
    return [...this.#assignments];
  }

  public get activeAssignments(): readonly Assignment[] {
    return this.#assignments.filter((assignment) => assignment.isActive);
  }

  /** Called by Assignment's constructor to complete the link. */
  public registerAssignment(assignment: Assignment): void {
    if (!this.#assignments.includes(assignment)) {
      this.#assignments.push(assignment);
    }
  }
}
