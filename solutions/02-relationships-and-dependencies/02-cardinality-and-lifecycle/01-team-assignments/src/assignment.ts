import { Developer } from "./developer";
import { Project } from "./project";

export type AssignmentStatus = "assigned" | "removed";

/**
 * The M:N link object. Carries its own facts (role) and lifecycle
 * (assigned -> removed, terminal). Creating one links BOTH sides.
 */
export class Assignment {
  #developer: Developer;
  #project: Project;
  #role: string;
  #status: AssignmentStatus = "assigned";

  constructor(developer: Developer, project: Project, role: string) {
    if (developer == null) {
      throw new Error("A developer is required.");
    }
    if (project == null) {
      throw new Error("A project is required.");
    }
    if (role.trim().length === 0) {
      throw new Error("Assignment role must not be blank.");
    }

    this.#developer = developer;
    this.#project = project;
    this.#role = role.trim();

    developer.registerAssignment(this);
    project.registerAssignment(this);
  }

  public get developer(): Developer {
    return this.#developer;
  }

  public get project(): Project {
    return this.#project;
  }

  public get role(): string {
    return this.#role;
  }

  public get status(): AssignmentStatus {
    return this.#status;
  }

  public get isActive(): boolean {
    return this.#status === "assigned";
  }

  public remove(): void {
    if (this.#status !== "assigned") {
      throw new Error("This assignment has already been removed.");
    }
    this.#status = "removed";
  }
}
