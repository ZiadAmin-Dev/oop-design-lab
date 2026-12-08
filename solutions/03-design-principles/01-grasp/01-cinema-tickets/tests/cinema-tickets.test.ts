import { describe, expect, it } from "vitest";
import { Ticket, type TicketCategory } from "../src/ticket";
import { Screening } from "../src/screening";
import { SequentialTicketCodeGenerator } from "../src/ticket-code-generator";
import {
  CardPaymentProvider,
  CashPaymentProvider,
  type PaymentProvider,
} from "../src/payment-provider";
import { InMemoryTicketRepository } from "../src/ticket-repository";
import { TicketBookingService } from "../src/ticket-booking-service";

describe("Ticket", () => {
  it("holds validated code, category, and price", () => {
    const ticket = new Ticket("T-0001", "premium", 25);
    expect(ticket.code).toBe("T-0001");
    expect(ticket.category).toBe("premium");
    expect(ticket.price).toBe(25);
  });

  it("rejects blank codes, unknown categories, and invalid prices", () => {
    expect(() => new Ticket(" ", "standard", 15)).toThrowError(/must not be blank/);
    expect(() => new Ticket("T-1", "vip" as never, 15)).toThrowError(/category must be/);
    expect(() => new Ticket("T-1", "standard", -1)).toThrowError(RangeError);
  });
});

describe("Screening (Expert + Creator)", () => {
  it("prices categories and tracks seats left as tickets sell", () => {
    const screening = new Screening("Dune: Part Two", 3);

    expect(screening.ticketPrice("standard")).toBe(15);
    expect(screening.ticketPrice("premium")).toBe(25);
    expect(screening.seatsLeft).toBe(3);

    const ticket = screening.sellTicket("T-0001", "premium");
    expect(ticket.price).toBe(25);
    expect(screening.soldCount).toBe(1);
    expect(screening.seatsLeft).toBe(2);
    expect(screening.findTicket("T-0001")).toBe(ticket);
  });

  it("refuses to oversell and validates capacity/quantity", () => {
    const screening = new Screening("Tiny Preview", 1);
    screening.sellTicket("T-0001", "standard");

    expect(screening.hasSeatsFor(1)).toBe(false);
    expect(() => screening.sellTicket("T-0002", "standard")).toThrowError(/is full/);
    expect(() => screening.hasSeatsFor(0)).toThrowError(RangeError);
    expect(() => new Screening("X", 0)).toThrowError(RangeError);
    expect(() => screening.ticketPrice("vip" as never)).toThrowError(/category must be/);
  });

  it("hands out a fresh tickets array callers cannot corrupt the count through", () => {
    const screening = new Screening("Dune: Part Two", 5);
    screening.sellTicket("T-0001", "standard");

    (screening.tickets as Ticket[]).push(new Ticket("FAKE", "standard", 15));

    expect(screening.soldCount).toBe(1);
    expect(screening.seatsLeft).toBe(4);
  });
});

describe("SequentialTicketCodeGenerator (Pure Fabrication)", () => {
  it("issues zero-padded sequential codes", () => {
    const generator = new SequentialTicketCodeGenerator();
    expect(generator.nextCode()).toBe("T-0001");
    expect(generator.nextCode()).toBe("T-0002");
  });
});

describe("payment providers (Protected Variations)", () => {
  it("card and cash format behind one contract", () => {
    expect(new CardPaymentProvider().charge(30, "Nadia")).toBe(
      "CARD charged 30 to Nadia",
    );
    expect(new CashPaymentProvider().charge(30, "Nadia")).toBe(
      "CASH received 30 from Nadia",
    );
  });
});

describe("TicketBookingService as Controller", () => {
  function setup() {
    const repository = new InMemoryTicketRepository();
    const service = new TicketBookingService(
      new CardPaymentProvider(),
      new SequentialTicketCodeGenerator(),
      repository,
    );
    return { service, repository };
  }

  it("buys tickets end-to-end: charged once, tickets created, saved, returned", () => {
    const { service, repository } = setup();
    const screening = new Screening("Dune: Part Two", 10);

    const tickets = service.buyTickets(screening, "premium", 2, "Nadia");

    expect(tickets.map((t) => t.code)).toEqual(["T-0001", "T-0002"]);
    expect(tickets.map((t) => t.price)).toEqual([25, 25]);
    expect(repository.size).toBe(2);
    expect(repository.findByCode("T-0002")?.category).toBe("premium");
    expect(screening.seatsLeft).toBe(8);
  });

  it("refuses a full screening BEFORE charging anyone", () => {
    const calls: string[] = [];
    const service = new TicketBookingService(
      {
        charge: () => {
          calls.push("charged");
          return "PAID";
        },
      },
      new SequentialTicketCodeGenerator(),
      new InMemoryTicketRepository(),
    );
    const screening = new Screening("Tiny Preview", 1);
    screening.sellTicket("T-0000", "standard");

    expect(() => service.buyTickets(screening, "standard", 1, "Nadia")).toThrowError(
      /has 0 seats left/,
    );
    expect(calls).toEqual([]);
  });

  it("charges through a fake provider with the expert-computed total, zero service edits", () => {
    const charged: string[] = [];
    const fakePayment: PaymentProvider = {
      charge: (amount, buyer) => {
        charged.push(`${buyer}:${amount}`);
        return "FAKE-PAID";
      },
    };
    const service = new TicketBookingService(
      fakePayment,
      new SequentialTicketCodeGenerator(),
      new InMemoryTicketRepository(),
    );
    const screening = new Screening("Dune: Part Two", 10);

    const tickets = service.buyTickets(screening, "standard", 3, "Omar");

    expect(charged).toEqual(["Omar:45"]); // 3 × 15, computed by Screening's price expert
    expect(tickets).toHaveLength(3);
  });

  it("validates quantity and buyer before charging", () => {
    const { service } = setup();
    const screening = new Screening("Dune: Part Two", 10);

    expect(() => service.buyTickets(screening, "standard", 0, "Nadia")).toThrowError(
      RangeError,
    );
    expect(() => service.buyTickets(screening, "standard", 1, " ")).toThrowError(
      /must not be blank/,
    );
    expect(screening.soldCount).toBe(0);
  });

  it("rejects missing collaborators at construction", () => {
    expect(
      () =>
        new TicketBookingService(
          null as unknown as PaymentProvider,
          new SequentialTicketCodeGenerator(),
          new InMemoryTicketRepository(),
        ),
    ).toThrowError(/payment provider is required/);
  });
});
