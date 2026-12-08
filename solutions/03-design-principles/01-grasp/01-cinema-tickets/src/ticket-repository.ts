import type { Ticket } from "./ticket";

/**
 * Persistence boundary (Indirection): the service depends on this
 * contract, never on how tickets are stored.
 */
export interface TicketRepository {
  save(ticket: Ticket): void;
  findByCode(code: string): Ticket | undefined;
}

/** Default repository used here: tickets held in memory. */
export class InMemoryTicketRepository implements TicketRepository {
  #tickets: Ticket[] = [];

  public save(ticket: Ticket): void {
    if (ticket == null) {
      throw new Error("A ticket is required.");
    }

    const duplicate = this.#tickets.some(
      (existing) => existing.code === ticket.code,
    );

    if (duplicate) {
      throw new Error(`Ticket "${ticket.code}" is already saved.`);
    }

    this.#tickets.push(ticket);
  }

  public findByCode(code: string): Ticket | undefined {
    return this.#tickets.find((ticket) => ticket.code === code.trim());
  }

  public get size(): number {
    return this.#tickets.length;
  }
}
