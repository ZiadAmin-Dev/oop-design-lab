import type { Screening } from "./screening";
import type { Ticket, TicketCategory } from "./ticket";
import type { TicketCodeGenerator } from "./ticket-code-generator";
import type { PaymentProvider } from "./payment-provider";
import type { TicketRepository } from "./ticket-repository";

/**
 * Box-office Controller: handles the buy-tickets system event by
 * sequencing — and only sequencing:
 *
 *   validate quantity -> ask screening (price + seats) ->
 *   charge payment -> screening sells tickets -> repository saves.
 *
 * A failed charge creates no tickets; a full screening is refused
 * before anyone is charged.
 */
export class TicketBookingService {
  #paymentProvider: PaymentProvider;
  #codeGenerator: TicketCodeGenerator;
  #repository: TicketRepository;

  constructor(
    paymentProvider: PaymentProvider,
    codeGenerator: TicketCodeGenerator,
    repository: TicketRepository,
  ) {
    if (paymentProvider == null) {
      throw new Error("A payment provider is required.");
    }
    if (codeGenerator == null) {
      throw new Error("A ticket code generator is required.");
    }
    if (repository == null) {
      throw new Error("A ticket repository is required.");
    }

    this.#paymentProvider = paymentProvider;
    this.#codeGenerator = codeGenerator;
    this.#repository = repository;
  }

  /** Buys `quantity` tickets; returns the created tickets in order. */
  public buyTickets(
    screening: Screening,
    category: TicketCategory,
    quantity: number,
    buyerName: string,
  ): readonly Ticket[] {
    if (screening == null) {
      throw new Error("A screening is required.");
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError("Ticket quantity must be a positive whole number.");
    }
    if (buyerName.trim().length === 0) {
      throw new Error("Buyer name must not be blank.");
    }

    const total = screening.ticketPrice(category) * quantity;

    if (!screening.hasSeatsFor(quantity)) {
      throw new Error(
        `Screening "${screening.title}" has ${screening.seatsLeft} seats left; ${quantity} requested.`,
      );
    }

    this.#paymentProvider.charge(total, buyerName.trim());

    const tickets: Ticket[] = [];
    for (let i = 0; i < quantity; i += 1) {
      const ticket = screening.sellTicket(this.#codeGenerator.nextCode(), category);
      this.#repository.save(ticket);
      tickets.push(ticket);
    }

    return tickets;
  }
}
