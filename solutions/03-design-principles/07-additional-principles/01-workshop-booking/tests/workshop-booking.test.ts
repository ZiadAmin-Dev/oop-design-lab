import { describe, expect, it } from "vitest";
import {
  OnlineDeliveryMode,
  RoomDeliveryMode,
  type DeliveryMode,
} from "../src/delivery-mode";
import { Workshop } from "../src/workshop";
import { Booking } from "../src/booking";
import {
  InMemoryWorkshopRepository,
  type WorkshopRepository,
} from "../src/workshop-repository";
import { LogBookingNotifier, type BookingNotifier } from "../src/booking-notifier";
import { BookingService } from "../src/booking-service";

const woodwork = () =>
  new Workshop("WS-1", "Woodwork Basics", new RoomDeliveryMode("Room B", 12));

describe("Workshop facts and delivery modes (composition)", () => {
  it("holds trimmed id/title and rejects blanks and a missing mode", () => {
    const workshop = new Workshop(" WS-1 ", " Woodwork Basics ", new OnlineDeliveryMode());
    expect(workshop.id).toBe("WS-1");
    expect(workshop.title).toBe("Woodwork Basics");
    expect(() => new Workshop(" ", "Woodwork", new OnlineDeliveryMode())).toThrowError(
      /must not be blank/,
    );
    expect(
      () => new Workshop("WS-1", "Woodwork", null as unknown as DeliveryMode),
    ).toThrowError(/delivery mode is required/);
  });

  it("room mode reports its label and limit; online defaults to 50 seats", () => {
    const room = new RoomDeliveryMode("Room B", 12);
    expect(room.placeLabel()).toBe("Room B");
    expect(room.seatLimit()).toBe(12);

    const online = new OnlineDeliveryMode();
    expect(online.placeLabel()).toBe("Online");
    expect(online.seatLimit()).toBe(50);
    expect(new OnlineDeliveryMode(5).seatLimit()).toBe(5);
  });

  it("rejects invalid seat limits and blank room labels", () => {
    expect(() => new RoomDeliveryMode("Room B", 0)).toThrowError(RangeError);
    expect(() => new OnlineDeliveryMode(1.5)).toThrowError(RangeError);
    expect(() => new OnlineDeliveryMode(Number.NaN)).toThrowError(RangeError);
    expect(() => new RoomDeliveryMode(" ", 5)).toThrowError(/must not be blank/);
  });
});

describe("Booking lifecycle and least-surprise cancellation", () => {
  it("answers workshop questions in one hop (least knowledge)", () => {
    const booking = new Booking(woodwork(), "Mona");

    expect(booking.workshopId()).toBe("WS-1");
    expect(booking.workshopTitle()).toBe("Woodwork Basics");
    expect(booking.placeLabel()).toBe("Room B");
    expect(booking.memberName).toBe("Mona");
    expect(booking.isCancelled).toBe(false);
  });

  it("cancelling is terminal: a second cancel throws", () => {
    const booking = new Booking(woodwork(), "Mona");
    booking.cancel();
    expect(booking.isCancelled).toBe(true);
    expect(() => booking.cancel()).toThrowError(/already been cancelled/);
  });

  it("rejects blank member names", () => {
    expect(() => new Booking(woodwork(), " ")).toThrowError(/must not be blank/);
  });
});

describe("BookingService through contracts (Program to an Interface)", () => {
  function setup() {
    const repository = new InMemoryWorkshopRepository();
    const notifier = new LogBookingNotifier();
    const service = new BookingService(repository, notifier);
    return { service, repository, notifier };
  }

  it("books a seat and announces it exactly once", () => {
    const { service, notifier } = setup();
    service.registerWorkshop(woodwork());

    const booking = service.bookSeat("WS-1", "Mona");

    expect(booking.isCancelled).toBe(false);
    expect(notifier.messages).toEqual([
      'Booked Mona into "Woodwork Basics" (Room B)',
    ]);
  });

  it("refuses unknown workshops before notifying", () => {
    const { service, notifier } = setup();

    expect(() => service.bookSeat("missing", "Mona")).toThrowError(
      /No registered workshop/,
    );
    expect(notifier.messages).toHaveLength(0);
  });

  it("refuses bookings past the seat limit, silently for the notifier", () => {
    const { service, notifier } = setup();
    service.registerWorkshop(
      new Workshop("WS-2", "Tiny Class", new RoomDeliveryMode("Room A", 1)),
    );

    service.bookSeat("WS-2", "Mona");
    expect(() => service.bookSeat("WS-2", "Omar")).toThrowError(/fully booked/);
    expect(notifier.messages).toHaveLength(1);
  });

  it("a cancelled seat can be booked again", () => {
    const { service } = setup();
    service.registerWorkshop(
      new Workshop("WS-2", "Tiny Class", new RoomDeliveryMode("Room A", 1)),
    );

    const first = service.bookSeat("WS-2", "Mona");
    service.cancelBooking(first);
    const second = service.bookSeat("WS-2", "Omar");

    expect(second).not.toBe(first);
    expect(second.memberName).toBe("Omar");
  });

  it("drives wholly fake repository/notifier collaborators unchanged", () => {
    const sent: string[] = [];
    const fakeRepo: WorkshopRepository = {
      save: () => undefined,
      findById: (id) =>
        new Workshop(id, "Fake Workshop", new OnlineDeliveryMode(3)),
    };
    const fakeNotifier: BookingNotifier = {
      notify: (message) => sent.push(message),
    };
    const service = new BookingService(fakeRepo, fakeNotifier);

    const booking = service.bookSeat("FAKE-1", "Mona");

    expect(booking.placeLabel()).toBe("Online");
    expect(sent).toEqual(['Booked Mona into "Fake Workshop" (Online)']);
  });

  it("rejects null collaborators at construction", () => {
    expect(
      () =>
        new BookingService(
          null as unknown as WorkshopRepository,
          new LogBookingNotifier(),
        ),
    ).toThrowError(/repository is required/);
  });
});

describe("InMemoryWorkshopRepository + LogBookingNotifier", () => {
  it("rejects duplicate workshop ids and hands out message copies", () => {
    const repository = new InMemoryWorkshopRepository();
    repository.save(woodwork());
    expect(() => repository.save(woodwork())).toThrowError(/already registered/);

    const notifier = new LogBookingNotifier();
    notifier.notify("one");
    (notifier.messages as string[]).push("forged");
    expect(notifier.messages).toEqual(["one"]);
  });
});
