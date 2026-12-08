import { describe, expect, it } from "vitest";
import { Book } from "../src/book";
import {
  ReferenceLoanPolicy,
  StandardLoanPolicy,
  type LoanPolicy,
} from "../src/loan-policy";
import { Loan } from "../src/loan";
import { InMemoryBookRepository, type BookRepository } from "../src/book-repository";
import { LogLoanNotifier, type LoanNotifier } from "../src/loan-notifier";
import { LoanService } from "../src/loan-service";

const cleanCode = () => new Book("978-0132350884", "Clean Code");
const standard = () => new StandardLoanPolicy();

describe("Book facts", () => {
  it("holds trimmed isbn/title and rejects blanks", () => {
    const book = new Book(" 978-1 ", " Clean Code ");
    expect(book.isbn).toBe("978-1");
    expect(book.title).toBe("Clean Code");
    expect(() => new Book(" ", "Clean Code")).toThrowError(/must not be blank/);
    expect(() => new Book("978", "")).toThrowError(/must not be blank/);
  });
});

describe("loan policies (composition, not book subclasses)", () => {
  it("standard lends 14 renewable days by default; custom days honored", () => {
    expect(standard().loanDays()).toBe(14);
    expect(standard().allowsRenewal()).toBe(true);
    expect(new StandardLoanPolicy(7).loanDays()).toBe(7);
  });

  it("reference lends 2 non-renewable days", () => {
    expect(new ReferenceLoanPolicy().loanDays()).toBe(2);
    expect(new ReferenceLoanPolicy().allowsRenewal()).toBe(false);
  });

  it("rejects invalid loan-day counts", () => {
    expect(() => new StandardLoanPolicy(0)).toThrowError(RangeError);
    expect(() => new StandardLoanPolicy(1.5)).toThrowError(RangeError);
    expect(() => new StandardLoanPolicy(Number.NaN)).toThrowError(RangeError);
  });
});

describe("Loan lifecycle and least-surprise renewal", () => {
  it("computes due day from start + policy days, readable in one hop", () => {
    const loan = new Loan(cleanCode(), "Nadia", 10, standard());

    expect(loan.dueDay).toBe(24);
    expect(loan.bookTitle()).toBe("Clean Code");
    expect(loan.isbn()).toBe("978-0132350884");
    expect(loan.isReturned).toBe(false);
  });

  it("renews by extending the CURRENT due day, repeatably, before due", () => {
    const loan = new Loan(cleanCode(), "Nadia", 0, standard());

    expect(loan.renewOn(10)).toBe(28); // 14 + 14, not 10 + 14
    expect(loan.renewOn(28)).toBe(42); // on the due day still allowed
    expect(loan.dueDay).toBe(42);
  });

  it("refuses renewal when overdue, non-renewable, or returned", () => {
    const standardLoan = new Loan(cleanCode(), "Nadia", 0, standard());
    expect(() => standardLoan.renewOn(15)).toThrowError(/overdue/);
    expect(standardLoan.dueDay).toBe(14); // unchanged

    const referenceLoan = new Loan(cleanCode(), "Nadia", 0, new ReferenceLoanPolicy());
    expect(() => referenceLoan.renewOn(1)).toThrowError(/does not allow renewal/);

    standardLoan.returnBook();
    expect(() => standardLoan.renewOn(1)).toThrowError(/returned/);
  });

  it("returnBook is terminal and zeroes overdue counts", () => {
    const loan = new Loan(cleanCode(), "Nadia", 0, standard());

    expect(loan.overdueDaysOn(20)).toBe(6);
    loan.returnBook();
    expect(loan.overdueDaysOn(99)).toBe(0);
    expect(() => loan.returnBook()).toThrowError(/already been returned/);
  });

  it("rejects invalid construction and renewal days without side effects", () => {
    const book = cleanCode();
    const policy = standard();

    expect(() => new Loan(book, " ", 0, policy)).toThrowError(/must not be blank/);
    expect(() => new Loan(book, "Nadia", -1, policy)).toThrowError(RangeError);
    expect(() => new Loan(book, "Nadia", 0, null as unknown as LoanPolicy)).toThrowError(
      /loan policy is required/,
    );

    const loan = new Loan(book, "Nadia", 0, policy);
    expect(() => loan.renewOn(1.5)).toThrowError(RangeError);
    expect(loan.dueDay).toBe(14);
  });
});

describe("LoanService through contracts (Program to an Interface)", () => {
  function setup() {
    const repository = new InMemoryBookRepository();
    const notifier = new LogLoanNotifier();
    const service = new LoanService(repository, notifier);
    return { service, repository, notifier };
  }

  it("lends a catalogued book and announces it exactly once", () => {
    const { service, notifier } = setup();
    service.registerBook(cleanCode());

    const loan = service.lend("978-0132350884", "Nadia", 10, standard());

    expect(loan.dueDay).toBe(24);
    expect(notifier.messages).toEqual([
      'Loaned "Clean Code" to Nadia until day 24',
    ]);
  });

  it("refuses unknown ISBNs and already-out books before notifying", () => {
    const { service, notifier } = setup();
    service.registerBook(cleanCode());

    expect(() => service.lend("missing", "Nadia", 0, standard())).toThrowError(
      /No catalogued book/,
    );

    service.lend("978-0132350884", "Nadia", 0, standard());
    expect(() =>
      service.lend("978-0132350884", "Omar", 1, standard()),
    ).toThrowError(/already out on loan/);
    expect(notifier.messages).toHaveLength(1);
  });

  it("allows re-lending after return (new loan, same book object)", () => {
    const { service } = setup();
    const book = cleanCode();
    service.registerBook(book);
    const first = service.lend(book.isbn, "Nadia", 0, standard());
    service.returnLoan(first);

    const second = service.lend(book.isbn, "Omar", 30, standard());

    expect(second).not.toBe(first);
    expect(second.borrowerName).toBe("Omar");
    expect(second.dueDay).toBe(44);
  });

  it("drives wholly fake repository/notifier collaborators unchanged", () => {
    const sent: string[] = [];
    const fakeRepo: BookRepository = {
      save: () => undefined,
      findByIsbn: (isbn) => new Book(isbn, "Fake Title"),
    };
    const fakeNotifier: LoanNotifier = {
      notify: (message) => sent.push(message),
    };
    const service = new LoanService(fakeRepo, fakeNotifier);

    const loan = service.lend("FAKE-1", "Nadia", 0, new ReferenceLoanPolicy());

    expect(loan.dueDay).toBe(2);
    expect(sent).toEqual(['Loaned "Fake Title" to Nadia until day 2']);
  });

  it("rejects null collaborators at construction", () => {
    expect(
      () =>
        new LoanService(
          null as unknown as BookRepository,
          new LogLoanNotifier(),
        ),
    ).toThrowError(/repository is required/);
  });
});

describe("InMemoryBookRepository + LogLoanNotifier", () => {
  it("rejects duplicate ISBNs and hands out message copies", () => {
    const repository = new InMemoryBookRepository();
    repository.save(cleanCode());
    expect(() => repository.save(cleanCode())).toThrowError(/already catalogued/);

    const notifier = new LogLoanNotifier();
    notifier.notify("one");
    (notifier.messages as string[]).push("forged");
    expect(notifier.messages).toEqual(["one"]);
  });
});
