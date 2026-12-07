/**
 * Collaborator contract for reaching parents. Pure fabrication:
 * notifying is nobody's domain concept, so exactly one
 * collaborator owns delivery.
 */
export interface ParentNotifier {
  notify(message: string): void;
}

/** Default notifier used here: records messages in a log. */
export class LogParentNotifier implements ParentNotifier {
  #messages: string[] = [];

  public notify(message: string): void {
    this.#messages.push(message);
  }

  public get messages(): readonly string[] {
    return [...this.#messages];
  }
}
