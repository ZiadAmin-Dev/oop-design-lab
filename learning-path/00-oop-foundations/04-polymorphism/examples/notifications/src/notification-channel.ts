/**
 * The polymorphism contract: anything that can send a notification.
 * Callers depend on this interface — never on a concrete channel.
 */
export interface NotificationChannel {
  send(recipient: string, message: string): string;
}

function requireRecipient(recipient: string): string {
  const clean = recipient.trim();

  if (clean.length === 0) {
    throw new Error("Recipient must not be blank.");
  }

  return clean;
}

function requireMessage(message: string): string {
  const clean = message.trim();

  if (clean.length === 0) {
    throw new Error("Message must not be blank.");
  }

  return clean;
}

/** Email channel: validates an address-shaped recipient. */
export class EmailChannel implements NotificationChannel {
  public send(recipient: string, message: string): string {
    const to = requireRecipient(recipient);
    const body = requireMessage(message);

    if (!to.includes("@")) {
      throw new Error("Email recipient must contain '@'.");
    }

    return `EMAIL to ${to}: ${body}`;
  }
}

/** SMS channel: validates a digits-only recipient (phone-ish). */
export class SmsChannel implements NotificationChannel {
  public send(recipient: string, message: string): string {
    const to = requireRecipient(recipient);
    const body = requireMessage(message);

    if (!/^[0-9+]+$/.test(to)) {
      throw new Error("SMS recipient must be digits (optionally starting with +).");
    }

    return `SMS to ${to}: ${body}`;
  }
}

/** Push channel: accepts any non-blank device id. */
export class PushChannel implements NotificationChannel {
  public send(recipient: string, message: string): string {
    const to = requireRecipient(recipient);
    const body = requireMessage(message);

    return `PUSH to ${to}: ${body}`;
  }
}
