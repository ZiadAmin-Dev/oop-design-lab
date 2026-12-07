import type { Employee } from "./employee";

/**
 * Payroll run over a mixed employee list.
 *
 * The service depends only on the Employee contract. It never
 * branches on kind: monthlyPay() dispatch does the varying.
 * (Polymorphism in service of a stable core — Lesson 05's payoff
 * inside a hierarchy designed in this lesson.)
 */
export class PayrollService {
  #employees: Employee[];

  constructor(employees: Employee[]) {
    if (employees == null || employees.length === 0) {
      throw new Error("At least one employee is required for payroll.");
    }

    if (employees.some((employee) => employee == null)) {
      throw new Error("Employees must not be null.");
    }

    // Copy: later mutation of the caller's array cannot reach in.
    this.#employees = [...employees];
  }

  /** Total monthly payroll across every employee kind. */
  public totalMonthlyPayroll(): number {
    return this.#employees.reduce(
      (sum, employee) => sum + employee.monthlyPay(),
      0,
    );
  }

  /** Per-employee payslips as "Name: amount", in roster order. */
  public payslips(): readonly string[] {
    return this.#employees.map(
      (employee) => `${employee.name}: ${employee.monthlyPay()}`,
    );
  }
}
