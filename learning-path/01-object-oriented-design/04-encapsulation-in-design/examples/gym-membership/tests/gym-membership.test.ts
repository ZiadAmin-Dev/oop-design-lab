import { describe, expect, it } from "vitest";
import { MembershipPlan } from "../src/membership-plan";
import { Membership } from "../src/membership";
import { FrontDesk } from "../src/front-desk";

const basic = () => new MembershipPlan("Basic", 30, 30);
const premium = () => new MembershipPlan("Premium", 60, 60);

describe("MembershipPlan", () => {
  it("holds validated plan facts", () => {
    const plan = basic();
    expect(plan.name).toBe("Basic");
    expect(plan.monthlyFee).toBe(30);
    expect(plan.maxFreezeDaysPerYear).toBe(30);
  });

  it("rejects blank names and invalid fee/limit values", () => {
    expect(() => new MembershipPlan(" ", 30, 30)).toThrowError(/must not be blank/);
    expect(() => new MembershipPlan("Basic", -1, 30)).toThrowError(RangeError);
    expect(() => new MembershipPlan("Basic", 30, 0)).toThrowError(RangeError);
    expect(() => new MembershipPlan("Basic", 30, 1.5)).toThrowError(RangeError);
  });

  it("cannot be assigned from outside at run time", () => {
    const plan = basic();
    const writable = plan as { monthlyFee: number };
    expect(() => {
      writable.monthlyFee = 0;
    }).toThrowError(TypeError);
    expect(plan.monthlyFee).toBe(30);
  });
});

describe("Membership business rules (owned by the membership)", () => {
  it("starts active and admits its member", () => {
    const membership = new Membership("Nadia", basic());
    expect(membership.status).toBe("active");
    expect(membership.enterGym()).toBe("Welcome, Nadia!");
    expect(membership.monthlyCharge()).toBe(30);
  });

  it("freezes within the plan limit, tracking cumulative days", () => {
    const membership = new Membership("Nadia", basic());

    membership.freeze(10);
    expect(membership.status).toBe("frozen");
    expect(membership.freezeDaysUsed).toBe(10);
    expect(membership.monthlyCharge()).toBe(0);
    expect(() => membership.enterGym()).toThrowError(/entry denied/);

    membership.unfreeze();
    expect(membership.status).toBe("active");

    membership.freeze(20); // cumulative 30 = exactly the limit: allowed
    expect(membership.freezeDaysUsed).toBe(30);
  });

  it("refuses a freeze that would exceed the plan limit, unchanged", () => {
    const membership = new Membership("Nadia", basic());
    membership.freeze(25);
    membership.unfreeze();

    expect(() => membership.freeze(6)).toThrowError(/would exceed the plan limit/);
    expect(membership.status).toBe("active");
    expect(membership.freezeDaysUsed).toBe(25);
  });

  it("refuses invalid freeze days and wrong-state transitions", () => {
    const membership = new Membership("Nadia", basic());

    expect(() => membership.freeze(0)).toThrowError(RangeError);
    expect(() => membership.freeze(1.5)).toThrowError(RangeError);
    expect(() => membership.unfreeze()).toThrowError(/Cannot unfreeze/);

    membership.freeze(5);
    expect(() => membership.freeze(5)).toThrowError(/Cannot freeze/);
  });

  it("cancels terminally: every later operation refuses", () => {
    const membership = new Membership("Nadia", premium());
    membership.cancel();

    expect(membership.status).toBe("cancelled");
    expect(membership.monthlyCharge()).toBe(0);
    expect(() => membership.enterGym()).toThrowError(/entry denied/);
    expect(() => membership.freeze(1)).toThrowError(/Cannot freeze/);
    expect(() => membership.unfreeze()).toThrowError(/Cannot unfreeze/);
    expect(() => membership.cancel()).toThrowError(/already cancelled/);
  });

  it("rejects blank member names and null plans", () => {
    expect(() => new Membership(" ", basic())).toThrowError(/must not be blank/);
    expect(
      () => new Membership("Nadia", null as unknown as MembershipPlan),
    ).toThrowError(/plan is required/);
  });
});

describe("FrontDesk tells, never asks to decide", () => {
  it("registers (creates) memberships and rejects duplicates", () => {
    const desk = new FrontDesk();
    const nadia = desk.register("Nadia", basic());

    expect(desk.find("nadia")).toBe(nadia);
    expect(() => desk.register("nadia", premium())).toThrowError(
      /already registered/,
    );
  });

  it("check-in delegates the entry decision to the membership", () => {
    const desk = new FrontDesk();
    desk.register("Nadia", basic());

    expect(desk.checkIn("Nadia")).toBe("Welcome, Nadia!");

    desk.freeze("Nadia", 7);
    expect(() => desk.checkIn("Nadia")).toThrowError(/entry denied/);
  });

  it("freeze/cancel errors come from the membership unchanged", () => {
    const desk = new FrontDesk();
    desk.register("Nadia", basic());
    desk.freeze("Nadia", 28);

    // The plan-limit rule lives in Membership; the desk only forwards.
    expect(() => desk.freeze("Nadia", 5)).toThrowError(/Cannot freeze/);

    desk.cancel("Nadia");
    expect(desk.find("Nadia")?.status).toBe("cancelled");
  });

  it("throws for unknown members without touching anyone's state", () => {
    const desk = new FrontDesk();
    desk.register("Nadia", basic());

    expect(() => desk.checkIn("Ghost")).toThrowError(/No membership registered/);
    expect(desk.find("Nadia")?.status).toBe("active");
  });
});
