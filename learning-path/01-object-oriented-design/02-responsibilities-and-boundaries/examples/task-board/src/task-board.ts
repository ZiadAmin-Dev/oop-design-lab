import { TaskItem, type TaskPriority, type TaskStatus } from "./task-item";

/**
 * A collection of tasks. Responsibilities:
 *
 * - Creator: makes the tasks it contains (createTask);
 * - Expert on the collection: queries and completion rate;
 * - Guardian of uniqueness: one task per title (case-insensitive).
 *
 * It knows nothing about notifications or reporting formats.
 * Returned arrays are fresh copies; the TaskItem objects inside are
 * the board's actual tasks, meant to be acted on collaboratively.
 */
export class TaskBoard {
  #tasks: TaskItem[] = [];

  /** Creates a task in this board (the board is its Creator). */
  public createTask(title: string, priority: TaskPriority): TaskItem {
    const task = new TaskItem(title, priority);

    const duplicate = this.#tasks.some(
      (existing) => existing.title.toLowerCase() === task.title.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`A task titled "${task.title}" already exists on this board.`);
    }

    this.#tasks.push(task);
    return task;
  }

  public get size(): number {
    return this.#tasks.length;
  }

  /** Fresh array of the board's tasks (the objects themselves are shared on purpose). */
  public get tasks(): readonly TaskItem[] {
    return [...this.#tasks];
  }

  public findByTitle(title: string): TaskItem | undefined {
    const cleanTitle = title.trim().toLowerCase();
    return this.#tasks.find((task) => task.title.toLowerCase() === cleanTitle);
  }

  public tasksWithStatus(status: TaskStatus): readonly TaskItem[] {
    return this.#tasks.filter((task) => task.status === status);
  }

  /** Fraction of tasks done, 0 for an empty board. */
  public completionRate(): number {
    if (this.#tasks.length === 0) {
      return 0;
    }
    const done = this.#tasks.filter((task) => task.status === "done").length;
    return done / this.#tasks.length;
  }
}
