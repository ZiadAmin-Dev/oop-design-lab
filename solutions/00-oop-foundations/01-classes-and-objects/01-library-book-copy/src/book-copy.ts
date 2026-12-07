/**
 * One physical copy of a book in a library.
 *
 * Identity is the barcode; descriptive state is the title; loan state is
 * runtime-private and changes only through checkOut() and returnCopy().
 */
export class BookCopy {
  // STATIC state: one counter shared by the class (learning demo, as in
  // the lesson). It makes test expectations order-aware and would not be
  // thread-safe — real library software should ask whether a global count
  // belongs on BookCopy at all, instead of in a catalogue/report.
  private static _createdCount = 0;

  /** How many copies have been created in this process (static). */
  public static get createdCount(): number {
    return BookCopy._createdCount;
  }

  // Identity: compiler-enforced, set once at creation.
  public readonly barcode: string;

  // Descriptive state: also fixed at creation in this exercise.
  public readonly title: string;

  // Loan state: runtime-private, exposed read-only through the getter.
  // There is deliberately no constructor parameter for it: every copy
  // starts available, so impossible states cannot be born.
  #checkedOut = false;

  /** Whether this copy is currently checked out. Read-only from outside. */
  public get isCheckedOut(): boolean {
    return this.#checkedOut;
  }

  constructor(barcode: string, title: string) {
    if (!/^[0-9]{5}$/.test(barcode)) {
      throw new Error("Barcode must be exactly 5 digits.");
    }

    if (title.trim().length === 0) {
      throw new Error("Title must not be blank.");
    }

    this.barcode = barcode;
    this.title = title.trim();

    // Count only successful creations.
    BookCopy._createdCount++;
  }

  public checkOut(): void {
    if (this.#checkedOut) {
      // Throw before changing anything: state stays exactly as it was.
      throw new Error("This copy is already checked out.");
    }

    this.#checkedOut = true;
  }

  public returnCopy(): void {
    if (!this.#checkedOut) {
      throw new Error("This copy is not checked out.");
    }

    this.#checkedOut = false;
  }
}
