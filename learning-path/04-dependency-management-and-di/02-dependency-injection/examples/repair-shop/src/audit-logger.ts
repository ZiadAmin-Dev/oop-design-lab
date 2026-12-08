/**
 * Audit trail: an OPTIONAL infrastructure dependency.
 *
 * Injected by PROPERTY (setter) after construction — repairs work
 * with no logger at all, which is exactly the trade-off property
 * injection exists for (Lesson §2.3). It must never silently
 * swallow repair failures; it only records successes.
 */
export interface AuditLogger {
  log(message: string): void;
}

/** Teaching stand-in: keeps audit lines in memory. */
export class MemoryAuditLogger implements AuditLogger {
  #lines: string[] = [];

  public log(message: string): void {
    this.#lines.push(message);
  }

  public get lines(): readonly string[] {
    return [...this.#lines];
  }
}
