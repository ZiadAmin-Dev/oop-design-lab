import { Employee } from "./employee";

/**
 * Hourly employee: pay = hourly rate × hours recorded this month.
 * Hours are state the employee owns; monthlyPay() only reads it.
 */
export class HourlyEmployee extends Employee {
  #hourlyRate: number;
  #hoursWorked = 0;

  constructor(employeeId: string, name: string, hourlyRate: number) {
    Employee.requireFiniteNonNegative(hourlyRate, "Hourly rate");
    super(employeeId, name);
    this.#hourlyRate = hourlyRate;
  }

  public get hoursWorked(): number {
    return this.#hoursWorked;
  }

  public recordHours(hours: number): void {
    if (!Number.isFinite(hours) || hours <= 0) {
      throw new RangeError("Recorded hours must be a finite number > 0.");
    }
    this.#hoursWorked += hours;
  }

  public override monthlyPay(): number {
    return this.#hourlyRate * this.#hoursWorked;
  }
}
