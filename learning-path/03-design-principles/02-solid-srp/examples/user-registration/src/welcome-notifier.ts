import type { User } from "./user";

/**
 * Announcement contract: welcome a newly registered user.
 * Wording and channel are volatile — behind this one method.
 */
export interface WelcomeNotifier {
  welcome(user: User): void;
}

/** Default notifier used here: records welcome messages in a log. */
export class LogWelcomeNotifier implements WelcomeNotifier {
  #messages: string[] = [];

  public welcome(user: User): void {
    this.#messages.push(`Welcome, ${user.username}!`);
  }

  public get messages(): readonly string[] {
    return [...this.#messages];
  }
}
