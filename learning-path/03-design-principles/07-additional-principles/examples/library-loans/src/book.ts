import { requireNonBlankText } from "./validation";

/**
 * A book: facts only (isbn/title). Loan rules do NOT live here —
 * they arrive by composition through LoanPolicy (Lesson §2.1),
 * not by a ReferenceBook subclass hierarchy.
 */
export class Book {
  #isbn: string;
  #title: string;

  constructor(isbn: string, title: string) {
    this.#isbn = requireNonBlankText(isbn, "ISBN");
    this.#title = requireNonBlankText(title, "Book title");
  }

  public get isbn(): string {
    return this.#isbn;
  }

  public get title(): string {
    return this.#title;
  }
}
