import { Employee } from "./employee";

/** Salaried employee: fixed monthly salary. */
export class SalariedEmployee extends Employee {
  #monthlySalary: number;

  constructor(employeeId: string, name: string, monthlySalary: number) {
    Employee.requireFiniteNonNegative(monthlySalary, "Monthly salary");
    super(employeeId, name);
    this.#monthlySalary = monthlySalary;
  }

  public override monthlyPay(): number {
    return this.#monthlySalary;
  }
}
