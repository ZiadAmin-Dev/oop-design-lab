import { Developer } from "./developer";
import { Project } from "./project";
import { Assignment } from "./assignment";

/**
 * Assignment coordinator: the only creator of Assignment links.
 *
 * Enforces the cardinalities:
 * - uniqueness: at most one ACTIVE assignment per
 *   (developer, project) pair — a removed one may be replaced;
 * - capacity: a project's active member count never exceeds maxMembers;
 * - both sides linked, by Assignment's constructor.
 */
export class AssignmentService {
  #assignments: Assignment[] = [];

  public assign(developer: Developer, project: Project, role: string): Assignment {
    if (developer == null) {
      throw new Error("A developer is required.");
    }
    if (project == null) {
      throw new Error("A project is required.");
    }
    if (role.trim().length === 0) {
      throw new Error("Assignment role must not be blank.");
    }

    const duplicate = project.activeAssignments.some(
      (assignment) => assignment.developer === developer,
    );

    if (duplicate) {
      throw new Error(
        `Developer "${developer.developerId}" is already assigned to "${project.code}".`,
      );
    }

    if (!project.hasOpenSlot) {
      throw new Error(
        `Project "${project.code}" is full (max ${project.maxMembers} members).`,
      );
    }

    const assignment = new Assignment(developer, project, role.trim());
    this.#assignments.push(assignment);
    return assignment;
  }

  /** Removes the active assignment of a developer to a project. */
  public removeAssignment(developer: Developer, project: Project): void {
    const assignment = project.activeAssignments.find(
      (candidate) => candidate.developer === developer,
    );

    if (assignment === undefined) {
      throw new Error("No active assignment matches that developer and project.");
    }

    assignment.remove();
  }

  /** Developers actively assigned to a project (M:N read one way). */
  public membersOf(project: Project): readonly Developer[] {
    return project.activeAssignments.map((assignment) => assignment.developer);
  }

  /** Projects a developer is actively assigned to (M:N read the other way). */
  public projectsOf(developer: Developer): readonly Project[] {
    return developer.activeAssignments.map((assignment) => assignment.project);
  }

  public get assignmentCount(): number {
    return this.#assignments.length;
  }
}
