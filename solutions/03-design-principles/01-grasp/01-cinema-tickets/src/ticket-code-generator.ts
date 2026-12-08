/**
 * Pure fabrication: ticket-code issuance is a technical job no
 * domain object owns — so exactly one collaborator owns it.
 */
export interface TicketCodeGenerator {
  nextCode(): string;
}

/** Sequential codes: T-0001, T-0002, ... */
export class SequentialTicketCodeGenerator implements TicketCodeGenerator {
  #next = 1;

  public nextCode(): string {
    const code = `T-${String(this.#next).padStart(4, "0")}`;
    this.#next += 1;
    return code;
  }
}
