/**
 * Abstract base for employees: the shared identity contract.
 *
 * Behavioral promise every subtype must keep (the LSP core):
 * - monthlyPay() returns a finite number >= 0 for valid state;
 * - repeated calls without intervening state changes return the
 *   same amount (pay is a query, not a counter);
 * - invalid construction input is refused in every subtype.
 */
export abstract class Employee {
  #employeeId: string;
  #name: string;

  protected constructor(employeeId: string, name: string) {
    if (employeeId.trim().length === 0) {
      throw new Error("Employee id must not be blank.");
    }

    if (name.trim().length === 0) {
      throw new Error("Employee name must not be blank.");
    }

    this.#employeeId = employeeId.trim();
    this.#name = name.trim();
  }

  public get employeeId(): string {
    return this.#employeeId;
  }

  public get name(): string {
    return this.#name;
  }

  /** Monthly pay under this employee kind's own rule. */
  public abstract monthlyPay(): number;

  /** Shared guard subclasses reuse instead of re-inventing. */
  protected static requireFiniteNonNegative(value: number, label: string): void {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`${label} must be a finite number >= 0.`);
    }
  }
}
