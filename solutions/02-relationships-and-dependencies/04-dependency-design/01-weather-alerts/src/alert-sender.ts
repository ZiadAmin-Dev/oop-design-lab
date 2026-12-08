/**
 * Delivery contract: send one finished alert message.
 * Channels vary behind this surface; the service never knows which.
 */
export interface AlertSender {
  send(message: string): void;
}

/** Default sender used here: records messages in a log. */
export class LogAlertSender implements AlertSender {
  #messages: string[] = [];

  public send(message: string): void {
    this.#messages.push(message);
  }

  public get messages(): readonly string[] {
    return [...this.#messages];
  }
}
