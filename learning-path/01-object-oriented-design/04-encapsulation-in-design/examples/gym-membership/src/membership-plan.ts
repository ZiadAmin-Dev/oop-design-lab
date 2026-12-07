/**
 * A membership plan: immutable value-like object.
 * Owns exactly its own facts and their validation — nothing else.
 */
export class MembershipPlan {
  #name: string;
  #monthlyFee: number;
  #maxFreezeDaysPerYear: number;

  constructor(name: string, monthlyFee: number, maxFreezeDaysPerYear: number) {
    if (name.trim().length === 0) {
      throw new Error("Plan name must not be blank.");
    }

    if (!Number.isFinite(monthlyFee) || monthlyFee < 0) {
      throw new RangeError("Monthly fee must be a finite number >= 0.");
    }

    if (!Number.isInteger(maxFreezeDaysPerYear) || maxFreezeDaysPerYear <= 0) {
      throw new RangeError("Max freeze days per year must be a positive whole number.");
    }

    this.#name = name.trim();
    this.#monthlyFee = monthlyFee;
    this.#maxFreezeDaysPerYear = maxFreezeDaysPerYear;
  }

  public get name(): string {
    return this.#name;
  }

  public get monthlyFee(): number {
    return this.#monthlyFee;
  }

  public get maxFreezeDaysPerYear(): number {
    return this.#maxFreezeDaysPerYear;
  }
}
