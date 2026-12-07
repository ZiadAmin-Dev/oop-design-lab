import { describe, expect, it } from "vitest";
import { SalariedEmployee } from "../src/salaried-employee";
import { HourlyEmployee } from "../src/hourly-employee";
import { CommissionedEmployee } from "../src/commissioned-employee";
import { PayrollService } from "../src/payroll-service";
import { Employee } from "../src/employee";

describe("SalariedEmployee", () => {
  it("pays the fixed monthly salary, repeatably", () => {
    const employee = new SalariedEmployee("E-1", "Nadia", 3000);
    expect(employee.monthlyPay()).toBe(3000);
    expect(employee.monthlyPay()).toBe(3000); // query, not a counter
  });

  it("rejects negative and non-finite salaries before super()", () => {
    expect(() => new SalariedEmployee("E-1", "Nadia", -1)).toThrowError(RangeError);
    expect(() => new SalariedEmployee("E-1", "Nadia", Number.NaN)).toThrowError(
      RangeError,
    );
  });
});

describe("HourlyEmployee", () => {
  it("pays rate × recorded hours, changing only when hours change", () => {
    const employee = new HourlyEmployee("E-2", "Omar", 20);

    expect(employee.monthlyPay()).toBe(0);
    employee.recordHours(10);
    expect(employee.monthlyPay()).toBe(200);
    expect(employee.monthlyPay()).toBe(200); // stable until state changes
    employee.recordHours(5);
    expect(employee.monthlyPay()).toBe(300);
  });

  it("rejects non-positive recorded hours without changing state", () => {
    const employee = new HourlyEmployee("E-2", "Omar", 20);
    employee.recordHours(10);

    expect(() => employee.recordHours(0)).toThrowError(RangeError);
    expect(() => employee.recordHours(-3)).toThrowError(RangeError);
    expect(employee.hoursWorked).toBe(10);
  });
});

describe("CommissionedEmployee", () => {
  it("pays base plus commission on recorded sales", () => {
    const employee = new CommissionedEmployee("E-3", "Salwa", 1000, 10);

    expect(employee.monthlyPay()).toBe(1000);
    employee.recordSale(2000);
    expect(employee.monthlyPay()).toBeCloseTo(1200);
    employee.recordSale(1000);
    expect(employee.monthlyPay()).toBeCloseTo(1300);
  });

  it("rejects invalid base, rates, and sale amounts", () => {
    expect(() => new CommissionedEmployee("E-3", "Salwa", -1, 10)).toThrowError(
      RangeError,
    );
    expect(() => new CommissionedEmployee("E-3", "Salwa", 1000, 101)).toThrowError(
      RangeError,
    );

    const employee = new CommissionedEmployee("E-3", "Salwa", 1000, 10);
    expect(() => employee.recordSale(-5)).toThrowError(RangeError);
    expect(employee.salesTotal).toBe(0);
  });
});

describe("shared base contract (every subtype inherits it)", () => {
  it("rejects blank id/name in all three subclasses", () => {
    expect(() => new SalariedEmployee(" ", "Nadia", 3000)).toThrowError(
      /must not be blank/,
    );
    expect(() => new HourlyEmployee("E-2", "", 20)).toThrowError(/must not be blank/);
    expect(() => new CommissionedEmployee("E-3", " ", 1000, 10)).toThrowError(
      /must not be blank/,
    );
  });

  it("honors the monthlyPay promise through base references (substitutability)", () => {
    const hourly = new HourlyEmployee("E-2", "Omar", 20);
    hourly.recordHours(10);
    const commissioned = new CommissionedEmployee("E-3", "Salwa", 1000, 10);
    commissioned.recordSale(2000);

    const employees: Employee[] = [
      new SalariedEmployee("E-1", "Nadia", 3000),
      hourly,
      commissioned,
    ];

    for (const employee of employees) {
      const first = employee.monthlyPay();
      const second = employee.monthlyPay();
      expect(Number.isFinite(first)).toBe(true);
      expect(first).toBeGreaterThanOrEqual(0);
      expect(second).toBe(first); // history property: queries don't drift
    }
  });
});

describe("PayrollService over mixed subtypes", () => {
  it("totals and slips every kind through the base contract", () => {
    const service = new PayrollService([
      new SalariedEmployee("E-1", "Nadia", 3000),
      new HourlyEmployee("E-2", "Omar", 20),
      new CommissionedEmployee("E-3", "Salwa", 1000, 10),
    ]);

    // Omar/Salwa have no recorded hours/sales yet in this roster:
    expect(service.totalMonthlyPayroll()).toBe(4000);
    expect(service.payslips()).toEqual(["Nadia: 3000", "Omar: 0", "Salwa: 1000"]);
  });

  it("defensively copies the roster and rejects empty/null rosters", () => {
    const roster: Employee[] = [new SalariedEmployee("E-1", "Nadia", 3000)];
    const service = new PayrollService(roster);
    roster.push(new SalariedEmployee("E-9", "Late", 9999));

    expect(service.totalMonthlyPayroll()).toBe(3000);
    expect(() => new PayrollService([])).toThrowError(/At least one/);
    expect(
      () => new PayrollService([null as unknown as Employee]),
    ).toThrowError(/must not be null/);
  });
});
