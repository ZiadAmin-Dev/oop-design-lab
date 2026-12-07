import type { TaskBoard } from "./task-board";
import type { TaskItem } from "./task-item";
import type { Notifier } from "./notifier";

/**
 * A small use-case coordinator (Controller in GRASP's sense).
 *
 * Its only job: run the "complete this task" workflow across the
 * board, the task, and the notifier — in order, fail-fast.
 * It stores nothing, computes no rates, formats no reports.
 */
export class BoardService {
  #board: TaskBoard;
  #notifier: Notifier;

  constructor(board: TaskBoard, notifier: Notifier) {
    if (board == null) {
      throw new Error("A task board is required.");
    }
    if (notifier == null) {
      throw new Error("A notifier is required.");
    }
    this.#board = board;
    this.#notifier = notifier;
  }

  /**
   * Completes a titled task (starting it first if needed) and
   * announces the completion exactly once.
   */
  public completeTask(title: string): TaskItem {
    const task = this.#board.findByTitle(title);

    if (task === undefined) {
      throw new Error(`No task titled "${title.trim()}" exists on this board.`);
    }

    if (task.status === "todo") {
      task.start();
    }
    task.complete();

    this.#notifier.notify(`Task completed: ${task.title}`);
    return task;
  }
}
