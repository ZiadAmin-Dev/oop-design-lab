import { Book } from "./book";
import { Loan } from "./loan";
import type { LoanPolicy } from "./loan-policy";
import type { BookRepository } from "./book-repository";
import type { LoanNotifier } from "./loan-notifier";

/**
 * Lending coordinator (Controller). Sequencing and one active-loan
 * rule only; terms live in LoanPolicy, storage in BookRepository,
 * wording/delivery in LoanNotifier, lifecycle inside Loan.
 *
 * Least surprise in sequencing: everything that can refuse
 * (unknown book, already loaned, policy) is checked before the
 * notifier hears a word.
 */
export class LoanService {
  #repository: BookRepository;
  #notifier: LoanNotifier;
  #activeLoans: Loan[] = [];

  constructor(repository: BookRepository, notifier: LoanNotifier) {
    if (repository == null) {
      throw new Error("A book repository is required.");
    }
    if (notifier == null) {
      throw new Error("A loan notifier is required.");
    }

    this.#repository = repository;
    this.#notifier = notifier;
  }

  /** Catalogues a book for lending. */
  public registerBook(book: Book): void {
    this.#repository.save(book);
  }

  /**
   * Lends a catalogued book to a borrower until start+policy days.
   * The same physical book may have only one unreturned loan.
   */
  public lend(isbn: string, borrowerName: string, startDay: number, policy: LoanPolicy): Loan {
    const book = this.#repository.findByIsbn(isbn);

    if (book === undefined) {
      throw new Error(`No catalogued book with ISBN "${isbn.trim()}".`);
    }

    const alreadyOut = this.#activeLoans.some(
      (loan) => loan.isbn() === book.isbn && !loan.isReturned,
    );

    if (alreadyOut) {
      throw new Error(`Book "${book.isbn}" is already out on loan.`);
    }

    const loan = new Loan(book, borrowerName, startDay, policy);
    this.#activeLoans.push(loan);

    this.#notifier.notify(
      `Loaned "${loan.bookTitle()}" to ${loan.borrowerName} until day ${loan.dueDay}`,
    );

    return loan;
  }

  /** Returns a loan through the loan's own guarded transition. */
  public returnLoan(loan: Loan): void {
    loan.returnBook();
  }
}
