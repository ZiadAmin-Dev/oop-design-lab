export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

const PRIORITIES: readonly TaskPriority[] = ["low", "medium", "high"];

/**
 * One task. Responsibility: its own identity and lifecycle.
 *
 * Knows: its title and priority. Does: start and complete, in order.
 * Refuses: starting twice, completing out of order, invalid input.
 * Nothing about boards, notifications, or reports lives here.
 */
export class TaskItem {
  #title: string;
  #priority: TaskPriority;
  #status: TaskStatus = "todo";

  constructor(title: string, priority: TaskPriority) {
    if (title.trim().length === 0) {
      throw new Error("Task title must not be blank.");
    }

    if (!PRIORITIES.includes(priority)) {
      throw new Error(`Task priority must be one of: ${PRIORITIES.join(", ")}.`);
    }

    this.#title = title.trim();
    this.#priority = priority;
  }

  public get title(): string {
    return this.#title;
  }

  public get priority(): TaskPriority {
    return this.#priority;
  }

  public get status(): TaskStatus {
    return this.#status;
  }

  public start(): void {
    if (this.#status !== "todo") {
      throw new Error(`Task "${this.#title}" cannot be started from "${this.#status}".`);
    }
    this.#status = "in_progress";
  }

  public complete(): void {
    if (this.#status !== "in_progress") {
      throw new Error(`Task "${this.#title}" cannot be completed from "${this.#status}".`);
    }
    this.#status = "done";
  }
}
