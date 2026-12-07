import { MembershipPlan } from "./membership-plan";

export type MembershipStatus = "active" | "frozen" | "cancelled";

/**
 * One gym membership. Business rules live HERE, beside the state
 * they govern — callers tell it what to do, never decide for it:
 *
 * - freeze only from active, cumulative days within the plan limit;
 * - unfreeze only from frozen;
 * - cancel is terminal (from active or frozen);
 * - entry only from active;
 * - monthly charge follows status (active: fee, otherwise 0).
 */
export class Membership {
  #memberName: string;
  #plan: MembershipPlan;
  #status: MembershipStatus = "active";
  #freezeDaysUsed = 0;

  constructor(memberName: string, plan: MembershipPlan) {
    if (memberName.trim().length === 0) {
      throw new Error("Member name must not be blank.");
    }
    if (plan == null) {
      throw new Error("A membership plan is required.");
    }

    this.#memberName = memberName.trim();
    this.#plan = plan;
  }

  public get memberName(): string {
    return this.#memberName;
  }

  public get plan(): MembershipPlan {
    return this.#plan;
  }

  public get status(): MembershipStatus {
    return this.#status;
  }

  public get freezeDaysUsed(): number {
    return this.#freezeDaysUsed;
  }

  public freeze(days: number): void {
    this.#requireStatus("active", "freeze");

    if (!Number.isInteger(days) || days <= 0) {
      throw new RangeError("Freeze days must be a positive whole number.");
    }

    if (this.#freezeDaysUsed + days > this.#plan.maxFreezeDaysPerYear) {
      throw new Error(
        `Freezing ${days} days would exceed the plan limit of ${this.#plan.maxFreezeDaysPerYear} days per year.`,
      );
    }

    this.#freezeDaysUsed += days;
    this.#status = "frozen";
  }

  public unfreeze(): void {
    this.#requireStatus("frozen", "unfreeze");
    this.#status = "active";
  }

  public cancel(): void {
    if (this.#status === "cancelled") {
      throw new Error(`Membership for "${this.#memberName}" is already cancelled.`);
    }
    this.#status = "cancelled";
  }

  /** Tells the membership to admit the member — it decides itself. */
  public enterGym(): string {
    if (this.#status !== "active") {
      throw new Error(
        `Membership for "${this.#memberName}" is ${this.#status}; entry denied.`,
      );
    }
    return `Welcome, ${this.#memberName}!`;
  }

  /** Monthly charge by own status: full fee only while active. */
  public monthlyCharge(): number {
    return this.#status === "active" ? this.#plan.monthlyFee : 0;
  }

  #requireStatus(expected: MembershipStatus, action: string): void {
    if (this.#status !== expected) {
      throw new Error(
        `Cannot ${action} a membership that is "${this.#status}".`,
      );
    }
  }
}
