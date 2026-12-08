import { Book } from "./book";
import { LoanPolicy } from "./loan-policy";
import { requireNonBlankText, requireWholeNonNegative } from "./validation";

/**
 * One loan of one book to one borrower.
 *
 * Composition over inheritance: loan terms come from the injected
 * LoanPolicy collaborator — there is no ReferenceBook subclass.
 * Least surprise: renewOn EXTENDS the current due day (it never
 * resets from an ambiguous "today"), and only before that due day.
 */
export class Loan {
  #book: Book;
  #borrowerName: string;
  #policy: LoanPolicy;
  #startDay: number;
  #dueDay: number;
  #returned = false;

  constructor(book: Book, borrowerName: string, startDay: number, policy: LoanPolicy) {
    if (book == null) {
      throw new Error("A book is required.");
    }
    if (policy == null) {
      throw new Error("A loan policy is required.");
    }

    requireWholeNonNegative(startDay, "Start day");

    this.#book = book;
    this.#borrowerName = requireNonBlankText(borrowerName, "Borrower name");
    this.#policy = policy;
    this.#startDay = startDay;
    this.#dueDay = startDay + policy.loanDays();
  }

  public get borrowerName(): string {
    return this.#borrowerName;
  }

  public get startDay(): number {
    return this.#startDay;
  }

  public get dueDay(): number {
    return this.#dueDay;
  }

  public get isReturned(): boolean {
    return this.#returned;
  }

  /** Least-knowledge access: ask the loan, never chain to its book. */
  public bookTitle(): string {
    return this.#book.title;
  }

  public isbn(): string {
    return this.#book.isbn;
  }

  /**
   * Renews by extending the CURRENT due day by the policy period.
   * Refused when returned, when policy forbids renewal, or when
   * `day` is already past the due day (overdue loans renew not).
   */
  public renewOn(day: number): number {
    requireWholeNonNegative(day, "Renewal day");

    if (this.#returned) {
      throw new Error("A returned loan cannot be renewed.");
    }

    if (!this.#policy.allowsRenewal()) {
      throw new Error("This loan policy does not allow renewal.");
    }

    if (day > this.#dueDay) {
      throw new Error("An overdue loan cannot be renewed.");
    }

    this.#dueDay += this.#policy.loanDays();
    return this.#dueDay;
  }

  public returnBook(): void {
    if (this.#returned) {
      throw new Error("This loan has already been returned.");
    }
    this.#returned = true;
  }

  /** Whole days overdue on `day`; 0 while returned or not yet due. */
  public overdueDaysOn(day: number): number {
    requireWholeNonNegative(day, "Day");

    if (this.#returned) {
      return 0;
    }

    return Math.max(0, day - this.#dueDay);
  }
}
