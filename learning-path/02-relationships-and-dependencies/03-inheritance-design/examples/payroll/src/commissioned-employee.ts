import { Employee } from "./employee";

/**
 * Commissioned employee: base salary plus commission on recorded sales.
 * Sales are accumulated state; monthlyPay() reads, never mutates.
 */
export class CommissionedEmployee extends Employee {
  #baseSalary: number;
  #commissionRatePercent: number;
  #salesTotal = 0;

  constructor(
    employeeId: string,
    name: string,
    baseSalary: number,
    commissionRatePercent: number,
  ) {
    Employee.requireFiniteNonNegative(baseSalary, "Base salary");

    if (
      !Number.isFinite(commissionRatePercent) ||
      commissionRatePercent < 0 ||
      commissionRatePercent > 100
    ) {
      throw new RangeError("Commission rate percent must be between 0 and 100.");
    }

    super(employeeId, name);
    this.#baseSalary = baseSalary;
    this.#commissionRatePercent = commissionRatePercent;
  }

  public get salesTotal(): number {
    return this.#salesTotal;
  }

  public recordSale(amount: number): void {
    Employee.requireFiniteNonNegative(amount, "Sale amount");
    this.#salesTotal += amount;
  }

  public override monthlyPay(): number {
    const commission = this.#salesTotal * (this.#commissionRatePercent / 100);
    return this.#baseSalary + commission;
  }
}
