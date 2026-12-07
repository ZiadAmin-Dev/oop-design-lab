/**
 * Collaborator contract for announcements. A pure fabrication:
 * "notifying" is not a task-domain concept, but someone must own it —
 * exactly one someone, with this one job.
 */
export interface Notifier {
  notify(message: string): void;
}

/** Default notifier used in this lab: records messages in a log. */
export class MessageLogNotifier implements Notifier {
  #messages: string[] = [];

  public notify(message: string): void {
    this.#messages.push(message);
  }

  /** Fresh copy of the recorded messages, oldest first. */
  public get messages(): readonly string[] {
    return [...this.#messages];
  }
}
