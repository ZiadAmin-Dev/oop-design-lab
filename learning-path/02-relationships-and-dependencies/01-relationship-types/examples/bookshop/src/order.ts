import { Book } from "./book";
import type { Customer } from "./customer";

/** Snapshot of one order line, handed to callers as copies. */
export interface OrderLineView {
  readonly isbn: string;
  readonly title: string;
  readonly quantity: number;
}

/**
 * Internal line: created ONLY by Order (composition), never
 * constructed by callers, never handed out by reference.
 * When the order goes away, its lines have no independent meaning.
 */
interface OrderLine {
  book: Book;
  quantity: number;
}

/**
 * A customer order: COMPOSITION over its lines, ASSOCIATION to its customer.
 *
 * - Lines are parts created and owned by this whole (addLine).
 * - The customer exists independently; the order is associated with
 *   exactly one customer once placed (bidirectional link, maintained
 *   by Customer.placeOrder / Order.attachCustomer).
 */
export class Order {
  #reference: string; //e.g. "ORD-2023-0001"
  #lines: OrderLine[] = [];
  #customer: Customer | undefined;

  constructor(reference: string) {
    if (reference.trim().length === 0) {
      throw new Error("Order reference must not be blank.");
    }
    this.#reference = reference.trim();
  }

  public get reference(): string {
    return this.#reference;
  }

  public get customer(): Customer | undefined {
    return this.#customer;
  }

  /** Defensive snapshots of this order's own lines. */
  public get lines(): readonly OrderLineView[] {
    return this.#lines.map((line) => ({
      isbn: line.book.isbn,
      title: line.book.title,
      quantity: line.quantity,
    }));
  }

  public get subtotal(): number {
    return this.#lines.reduce(
      (sum, line) => sum + line.book.price * line.quantity,
      0,
    );
  }

  /** Creates (or merges) a line owned by this order. */
  public addLine(book: Book, quantity = 1): void {
    if (book == null) {
      throw new Error("A book is required.");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError("Quantity must be a positive whole number.");
    }

    const existing = this.#lines.find((line) => line.book === book);

    if (existing !== undefined) {
      existing.quantity += quantity;
      return;
    }

    this.#lines.push({ book, quantity });
  }

  /** Removes one OWNED line entirely. */
  public removeLine(isbn: string): boolean {
    const cleanIsbn = isbn.trim().toLowerCase();
    const index = this.#lines.findIndex(
      (line) => line.book.isbn.toLowerCase() === cleanIsbn,
    );

    if (index === -1) {
      return false;
    }

    this.#lines.splice(index, 1);
    return true;
  }

  /**
   * Links this order to a customer (called by Customer.placeOrder).
   * One customer per order; re-linking the same customer is a no-op.
   */
  public attachCustomer(customer: Customer): void {
    if (customer == null) {
      throw new Error("A customer is required.");
    }

    if (this.#customer === customer) {
      return;
    }

    if (this.#customer !== undefined) {
      throw new Error(`Order "${this.#reference}" already belongs to a customer.`);
    }

    this.#customer = customer;
    customer.registerOrder(this);
  }
}
