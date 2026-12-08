import { Ticket, type TicketCategory } from "./ticket";

/**
 * One screening: owns its capacity and its sold tickets.
 *
 * Information Expert for seats-left and category prices;
 * Creator of the tickets it sells (composition-style ownership:
 * tickets are born here, from this screening's capacity rule).
 */
export class Screening {
  static readonly STANDARD_PRICE = 15;
  static readonly PREMIUM_PRICE = 25;

  #title: string;
  #capacity: number;
  #tickets: Ticket[] = [];

  constructor(title: string, capacity: number) {
    if (title.trim().length === 0) {
      throw new Error("Screening title must not be blank.");
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new RangeError("Screening capacity must be a positive whole number.");
    }

    this.#title = title.trim();
    this.#capacity = capacity;
  }

  public get title(): string {
    return this.#title;
  }

  public get capacity(): number {
    return this.#capacity;
  }

  /** Fresh copy of issued tickets (objects shared on purpose). */
  public get tickets(): readonly Ticket[] {
    return [...this.#tickets];
  }

  public get soldCount(): number {
    return this.#tickets.length;
  }

  public get seatsLeft(): number {
    return this.#capacity - this.#tickets.length;
  }

  /** Expert answer: price of one ticket in a category. */
  public ticketPrice(category: TicketCategory): number {
    if (category === "standard") return Screening.STANDARD_PRICE;
    if (category === "premium") return Screening.PREMIUM_PRICE;
    throw new Error('Ticket category must be "standard" or "premium".');
  }

  public hasSeatsFor(quantity: number): boolean {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError("Ticket quantity must be a positive whole number.");
    }
    return this.seatsLeft >= quantity;
  }

  /** Creates and records one ticket — capacity checked here, the expert. */
  public sellTicket(code: string, category: TicketCategory): Ticket {
    const price = this.ticketPrice(category); // validates category

    if (!this.hasSeatsFor(1)) {
      throw new Error(`Screening "${this.#title}" is full.`);
    }

    const ticket = new Ticket(code, category, price);
    this.#tickets.push(ticket);
    return ticket;
  }

  public findTicket(code: string): Ticket | undefined {
    const cleanCode = code.trim();
    return this.#tickets.find((ticket) => ticket.code === cleanCode);
  }
}
