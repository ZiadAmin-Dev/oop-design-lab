/**
 * Audit trail: OPTIONAL infrastructure, property-injected.
 * Alterations complete with no logger attached.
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
