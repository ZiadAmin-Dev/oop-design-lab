/**
 * Loan terms as a composable policy — Program to an Interface:
 * Loan depends on this promise, never on a concrete policy class.
 */
export interface LoanPolicy {
  loanDays(): number;
  allowsRenewal(): boolean;
}

/** Standard loan: 14 days by default, renewable. */
export class StandardLoanPolicy implements LoanPolicy {
  #loanDays: number;

  constructor(loanDays = 14) {
    if (!Number.isInteger(loanDays) || loanDays <= 0) {
      throw new RangeError("Loan days must be a positive whole number.");
    }
    this.#loanDays = loanDays;
  }

  public loanDays(): number {
    return this.#loanDays;
  }

  public allowsRenewal(): boolean {
    return true;
  }
}

/** Reference loan: 2 days, never renewable. */
export class ReferenceLoanPolicy implements LoanPolicy {
  static readonly LOAN_DAYS = 2;

  public loanDays(): number {
    return ReferenceLoanPolicy.LOAN_DAYS;
  }

  public allowsRenewal(): boolean {
    return false;
  }
}
