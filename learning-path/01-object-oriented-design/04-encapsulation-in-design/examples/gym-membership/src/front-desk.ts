import { Membership } from "./membership";
import { MembershipPlan } from "./membership-plan";

/**
 * Front-desk coordinator: registry + use-case forwarding ONLY.
 *
 * It finds memberships and TELLS them what to do. It never asks
 * for status/days/fees to decide anything itself — business rules
 * stay inside Membership (Tell, Don't Ask).
 */
export class FrontDesk {
  #memberships: Membership[] = [];

  /** Registers a new membership (the desk creates what it holds). */
  public register(memberName: string, plan: MembershipPlan): Membership {
    const membership = new Membership(memberName, plan);

    const duplicate = this.#memberships.some(
      (existing) =>
        existing.memberName.toLowerCase() === membership.memberName.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`"${membership.memberName}" is already registered.`);
    }

    this.#memberships.push(membership);
    return membership;
  }

  /** Tells the named membership to admit its member. */
  public checkIn(memberName: string): string {
    return this.#find(memberName).enterGym();
  }

  /** Tells the named membership to freeze for the given days. */
  public freeze(memberName: string, days: number): void {
    this.#find(memberName).freeze(days);
  }

  /** Tells the named membership to cancel. */
  public cancel(memberName: string): void {
    this.#find(memberName).cancel();
  }

  public find(memberName: string): Membership | undefined {
    const cleanName = memberName.trim().toLowerCase();
    return this.#memberships.find(
      (membership) => membership.memberName.toLowerCase() === cleanName,
    );
  }

  #find(memberName: string): Membership {
    const membership = this.find(memberName);

    if (membership === undefined) {
      throw new Error(`No membership registered for "${memberName.trim()}".`);
    }

    return membership;
  }
}
