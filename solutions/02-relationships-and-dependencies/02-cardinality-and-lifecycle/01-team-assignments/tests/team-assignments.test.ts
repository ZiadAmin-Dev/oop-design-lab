import { describe, expect, it } from "vitest";
import { Developer } from "../src/developer";
import { Project } from "../src/project";
import { Assignment } from "../src/assignment";
import { AssignmentService } from "../src/assignment-service";

const nadia = () => new Developer("D-1", "Nadia");
const omar = () => new Developer("D-2", "Omar");
const apollo = (maxMembers = 2) => new Project("APOLLO", "Apollo", maxMembers);
const zephyr = () => new Project("ZEPHYR", "Zephyr", 5);

describe("Developer and Project facts", () => {
  it("validate identity fields and capacities", () => {
    expect(() => new Developer(" ", "Nadia")).toThrowError(/must not be blank/);
    expect(() => new Developer("D-1", "")).toThrowError(/must not be blank/);
    expect(() => new Project(" ", "Apollo", 3)).toThrowError(/must not be blank/);
    expect(() => new Project("APOLLO", "Apollo", 0)).toThrowError(RangeError);
    expect(() => new Project("APOLLO", "Apollo", 1.5)).toThrowError(RangeError);
  });
});

describe("M:N assignment through the service", () => {
  it("links both sides at creation and reads both ways", () => {
    const service = new AssignmentService();
    const developer = nadia();
    const project = apollo();

    const assignment = service.assign(developer, project, "backend");

    expect(assignment.developer).toBe(developer);
    expect(assignment.project).toBe(project);
    expect(assignment.role).toBe("backend");
    expect(developer.assignments).toEqual([assignment]);
    expect(project.assignments).toEqual([assignment]);
    expect(service.membersOf(project)).toEqual([developer]);
    expect(service.projectsOf(developer)).toEqual([project]);
  });

  it("lets one developer join many projects and one project hold many developers", () => {
    const service = new AssignmentService();
    const developer = nadia();
    const project = apollo();
    service.assign(developer, project, "backend");
    service.assign(developer, zephyr(), "reviewer");
    service.assign(omar(), project, "frontend");

    expect(service.projectsOf(developer)).toHaveLength(2);
    expect(service.membersOf(project)).toHaveLength(2);
  });

  it("rejects a duplicate active assignment for the same pair", () => {
    const service = new AssignmentService();
    const developer = nadia();
    const project = apollo();
    service.assign(developer, project, "backend");

    expect(() => service.assign(developer, project, "lead")).toThrowError(
      /already assigned/,
    );
    expect(project.memberCount).toBe(1);
  });

  it("enforces project capacity and frees the slot on removal", () => {
    const service = new AssignmentService();
    const project = apollo(1);
    const developer = nadia();
    service.assign(developer, project, "backend");

    expect(() => service.assign(omar(), project, "frontend")).toThrowError(
      /is full/,
    );

    service.removeAssignment(developer, project);
    expect(project.hasOpenSlot).toBe(true);

    const replacement = service.assign(omar(), project, "frontend");
    expect(replacement.developer.name).toBe("Omar");
    expect(project.memberCount).toBe(1);
  });
});

describe("Assignment lifecycle", () => {
  it("removes terminally: no second removal, no role edits refused silently", () => {
    const service = new AssignmentService();
    const developer = nadia();
    const project = apollo();
    const assignment = service.assign(developer, project, "backend");

    service.removeAssignment(developer, project);

    expect(assignment.status).toBe("removed");
    expect(assignment.isActive).toBe(false);
    expect(() => assignment.remove()).toThrowError(/already been removed/);
    expect(() => service.removeAssignment(developer, project)).toThrowError(
      /No active assignment/,
    );
  });

  it("allows re-assignment after removal as a NEW assignment object", () => {
    const service = new AssignmentService();
    const developer = nadia();
    const project = apollo();
    const first = service.assign(developer, project, "backend");
    service.removeAssignment(developer, project);

    const second = service.assign(developer, project, "lead");

    expect(second).not.toBe(first);
    expect(second.role).toBe("lead");
    expect(project.activeAssignments).toEqual([second]);
    expect(project.assignments).toHaveLength(2); // history kept, active is one
  });

  it("rejects blank roles and null parties before linking anything", () => {
    const service = new AssignmentService();
    const developer = nadia();
    const project = apollo();

    expect(() => service.assign(developer, project, " ")).toThrowError(
      /must not be blank/,
    );
    expect(() =>
      new Assignment(null as unknown as Developer, project, "backend"),
    ).toThrowError(/developer is required/);
    expect(developer.assignments).toEqual([]);
    expect(project.assignments).toEqual([]);
  });
});
