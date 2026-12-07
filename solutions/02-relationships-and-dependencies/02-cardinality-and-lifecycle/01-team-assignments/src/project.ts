import type { Assignment } from "./assignment";

/**
 * A project: the other M:N side, with a member capacity.
 * Cardinality: 0..* assignments bounded by capacity;
 * each assignment belongs to exactly one project.
 */
export class Project {
  #code: string;
  #name: string;
  #maxMembers: number;
  #assignments: Assignment[] = [];

  constructor(code: string, name: string, maxMembers: number) {
    if (code.trim().length === 0) {
      throw new Error("Project code must not be blank.");
    }
    if (name.trim().length === 0) {
      throw new Error("Project name must not be blank.");
    }
    if (!Number.isInteger(maxMembers) || maxMembers <= 0) {
      throw new RangeError("Max members must be a positive whole number.");
    }

    this.#code = code.trim();
    this.#name = name.trim();
    this.#maxMembers = maxMembers;
  }

  public get code(): string {
    return this.#code;
  }

  public get name(): string {
    return this.#name;
  }

  public get maxMembers(): number {
    return this.#maxMembers;
  }

  public get assignments(): readonly Assignment[] {
    return [...this.#assignments];
  }

  public get activeAssignments(): readonly Assignment[] {
    return this.#assignments.filter((assignment) => assignment.isActive);
  }

  public get memberCount(): number {
    return this.activeAssignments.length;
  }

  public get hasOpenSlot(): boolean {
    return this.memberCount < this.#maxMembers;
  }

  /** Called by Assignment's constructor to complete the link. */
  public registerAssignment(assignment: Assignment): void {
    if (!this.#assignments.includes(assignment)) {
      this.#assignments.push(assignment);
    }
  }
}
