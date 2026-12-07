import type { NotificationChannel } from "./notification-channel";

/**
 * Broadcasts one message through many channels.
 *
 * The Notifier knows only the NotificationChannel contract. It never
 * asks which concrete channel it is holding — the loop below is the
 * whole design: one call shape, runtime dispatch per actual object.
 */
export class Notifier {
  #channels: NotificationChannel[];

  constructor(channels: NotificationChannel[]) {
    if (channels == null || channels.length === 0) {
      throw new Error("At least one notification channel is required.");
    }

    if (channels.some((channel) => channel == null)) {
      throw new Error("Notification channels must not be null.");
    }

    // Copy the list: later mutation of the caller's array cannot
    // change this notifier's channels (Lesson 02 protection).
    this.#channels = [...channels];
  }

  /** Sends through every channel, in order, collecting each result. */
  public broadcast(recipient: string, message: string): string[] {
    return this.#channels.map((channel) => channel.send(recipient, message));
  }
}
