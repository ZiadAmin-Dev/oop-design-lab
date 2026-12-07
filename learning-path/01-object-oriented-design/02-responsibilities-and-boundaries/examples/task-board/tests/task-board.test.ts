import { describe, expect, it } from "vitest";
import { TaskItem } from "../src/task-item";
import { TaskBoard } from "../src/task-board";
import { MessageLogNotifier } from "../src/notifier";
import { BoardService } from "../src/board-service";

describe("TaskItem lifecycle (its own responsibility)", () => {
  it("starts as todo and moves todo -> in_progress -> done", () => {
    const task = new TaskItem("Write report", "high");
    expect(task.status).toBe("todo");

    task.start();
    expect(task.status).toBe("in_progress");

    task.complete();
    expect(task.status).toBe("done");
  });

  it("refuses to start twice or complete out of order", () => {
    const task = new TaskItem("Write report", "high");
    expect(() => task.complete()).toThrowError(/cannot be completed from "todo"/);

    task.start();
    expect(() => task.start()).toThrowError(/cannot be started/);
  });

  it("rejects blank titles and unknown priorities", () => {
    expect(() => new TaskItem("   ", "low")).toThrowError(/must not be blank/);
    expect(
      () => new TaskItem("Report", "urgent" as never),
    ).toThrowError(/priority must be one of/);
  });
});

describe("TaskBoard collection responsibilities", () => {
  it("creates tasks it contains and finds them by title", () => {
    const board = new TaskBoard();
    const task = board.createTask("Write report", "high");

    expect(board.size).toBe(1);
    expect(board.findByTitle("write report")).toBe(task);
    expect(board.findByTitle("missing")).toBeUndefined();
  });

  it("rejects duplicate titles ignoring case", () => {
    const board = new TaskBoard();
    board.createTask("Write report", "low");

    expect(() => board.createTask("write REPORT", "high")).toThrowError(
      /already exists/,
    );
    expect(board.size).toBe(1);
  });

  it("answers status queries and completion rate as the collection expert", () => {
    const board = new TaskBoard();
    const a = board.createTask("A", "low");
    const b = board.createTask("B", "medium");
    board.createTask("C", "high");
    a.start();
    a.complete();
    b.start();

    expect(board.tasksWithStatus("done").map((t) => t.title)).toEqual(["A"]);
    expect(board.tasksWithStatus("in_progress").map((t) => t.title)).toEqual(["B"]);
    expect(board.completionRate()).toBeCloseTo(1 / 3);
  });

  it("returns a fresh tasks array: mutating it cannot corrupt the board", () => {
    const board = new TaskBoard();
    board.createTask("A", "low");

    const snapshot = board.tasks as TaskItem[];
    snapshot.push(new TaskItem("Injected", "low"));

    expect(board.size).toBe(1);
    expect(board.findByTitle("Injected")).toBeUndefined();
  });

  it("reports a zero completion rate for an empty board", () => {
    expect(new TaskBoard().completionRate()).toBe(0);
  });
});

describe("BoardService coordination (not god work)", () => {
  function setup() {
    const board = new TaskBoard();
    const notifier = new MessageLogNotifier();
    const service = new BoardService(board, notifier);
    return { board, notifier, service };
  }

  it("completes a todo task end-to-end and notifies exactly once", () => {
    const { board, notifier, service } = setup();
    board.createTask("Write report", "high");

    const done = service.completeTask("Write report");

    expect(done.status).toBe("done");
    expect(notifier.messages).toEqual(["Task completed: Write report"]);
  });

  it("does not notify when the title is unknown", () => {
    const { notifier, service } = setup();

    expect(() => service.completeTask("Nope")).toThrowError(/No task titled/);
    expect(notifier.messages).toEqual([]);
  });

  it("refuses to complete an already-done task without notifying again", () => {
    const { board, notifier, service } = setup();
    board.createTask("Write report", "high");
    service.completeTask("Write report");

    expect(() => service.completeTask("Write report")).toThrowError(
      /cannot be completed/,
    );
    expect(notifier.messages).toHaveLength(1);
  });

  it("rejects missing collaborators at construction", () => {
    expect(
      () =>
        new BoardService(
          null as unknown as TaskBoard,
          new MessageLogNotifier(),
        ),
    ).toThrowError(/task board is required/);
  });
});

describe("MessageLogNotifier", () => {
  it("records messages and hands out copies", () => {
    const notifier = new MessageLogNotifier();
    notifier.notify("one");

    const snapshot = notifier.messages as string[];
    snapshot.push("forged");

    expect(notifier.messages).toEqual(["one"]);
  });
});
