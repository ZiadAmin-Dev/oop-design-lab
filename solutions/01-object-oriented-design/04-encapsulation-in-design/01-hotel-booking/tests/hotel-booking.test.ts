import { describe, expect, it } from "vitest";
import { HotelBooking } from "../src/hotel-booking";
import { BookingService } from "../src/booking-service";

function pendingBooking(): HotelBooking {
  return new HotelBooking("BK-1", "Nadia", 100, 3); // total 300
}

describe("HotelBooking lifecycle rules (owned by the booking)", () => {
  it("runs pending -> confirmed -> checked_in -> completed, returning the total", () => {
    const booking = pendingBooking();
    expect(booking.status).toBe("pending");
    expect(booking.total).toBe(300);

    booking.confirm();
    expect(booking.status).toBe("confirmed");

    booking.checkIn();
    expect(booking.status).toBe("checked_in");

    expect(booking.complete()).toBe(300);
    expect(booking.status).toBe("completed");
  });

  it("refuses out-of-order transitions from every state", () => {
    const booking = pendingBooking();

    expect(() => booking.checkIn()).toThrowError(/Cannot check in/);
    expect(() => booking.complete()).toThrowError(/Cannot complete/);

    booking.confirm();
    expect(() => booking.confirm()).toThrowError(/Cannot confirm/);
    expect(() => booking.complete()).toThrowError(/Cannot complete/);
  });

  it("cancels free from pending and records a zero fee", () => {
    const booking = pendingBooking();

    expect(booking.cancel()).toBe(0);
    expect(booking.status).toBe("cancelled");
    expect(booking.cancellationFee).toBe(0);
  });

  it("charges 20% of the total when cancelling a confirmed booking", () => {
    const booking = pendingBooking();
    booking.confirm();

    expect(booking.cancel()).toBeCloseTo(60);
    expect(booking.cancellationFee).toBeCloseTo(60);
    expect(booking.status).toBe("cancelled");
  });

  it("refuses cancellation once checked in, completed, or cancelled", () => {
    const checkedIn = pendingBooking();
    checkedIn.confirm();
    checkedIn.checkIn();
    expect(() => checkedIn.cancel()).toThrowError(/Cannot cancel/);

    const cancelled = pendingBooking();
    cancelled.cancel();
    expect(() => cancelled.cancel()).toThrowError(/Cannot cancel/);
    expect(() => cancelled.confirm()).toThrowError(/Cannot confirm/);
  });

  it("rejects blank reference/guest and invalid rate/nights at construction", () => {
    expect(() => new HotelBooking(" ", "Nadia", 100, 3)).toThrowError(
      /must not be blank/,
    );
    expect(() => new HotelBooking("BK-1", "", 100, 3)).toThrowError(
      /must not be blank/,
    );
    expect(() => new HotelBooking("BK-1", "Nadia", -1, 3)).toThrowError(RangeError);
    expect(() => new HotelBooking("BK-1", "Nadia", 100, 0)).toThrowError(RangeError);
    expect(() => new HotelBooking("BK-1", "Nadia", 100, 1.5)).toThrowError(RangeError);
  });

  it("cannot be assigned from outside at run time", () => {
    const booking = pendingBooking();
    const writable = booking as { nightlyRate: number };

    expect(() => {
      writable.nightlyRate = 1;
    }).toThrowError(TypeError);
    expect(booking.total).toBe(300);
  });
});

describe("BookingService tells, never decides", () => {
  it("registers bookings and rejects duplicate references", () => {
    const service = new BookingService();
    const booking = service.registerBooking("BK-1", "Nadia", 100, 3);

    expect(service.findByReference("bk-1")).toBe(booking);
    expect(() => service.registerBooking("bk-1", "Omar", 50, 1)).toThrowError(
      /already registered/,
    );
  });

  it("runs the full stay through telling the booking", () => {
    const service = new BookingService();
    service.registerBooking("BK-1", "Nadia", 100, 3);

    service.confirmBooking("BK-1");
    service.checkInBooking("BK-1");

    expect(service.completeBooking("BK-1")).toBe(300);
  });

  it("returns the booking-owned cancellation fee", () => {
    const service = new BookingService();
    service.registerBooking("BK-1", "Nadia", 100, 3);
    service.confirmBooking("BK-1");

    expect(service.cancelBooking("BK-1")).toBeCloseTo(60);
  });

  it("throws for unknown references without touching other bookings", () => {
    const service = new BookingService();
    service.registerBooking("BK-1", "Nadia", 100, 3);

    expect(() => service.confirmBooking("NOPE")).toThrowError(/No booking/);
    expect(service.findByReference("BK-1")?.status).toBe("pending");
  });
});
