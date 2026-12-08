import { Clock } from "./clock";
import { PaymentGateway } from "./payment-gateway";
import { ReceiptPrinter } from "./receipt-printer";
import { StockLedger } from "./stock-ledger";
import {
  requireNonBlankText,
  requirePositiveWhole,
  requireWholeNonNegative,
} from "./validation";

/**
 * Bakery counter policy (business core).
 *
 * Its dependencies are all *visible contracts* at the boundary:
 *   StockLedger    — business knowledge (stock concept)
 *   Clock          — external ambient (time)
 *   PaymentGateway — external vendor (payment)
 *   ReceiptPrinter — infrastructure device (printing)
 *
 * Sequencing (least surprise): every refusal — closed, sold out —
 * is decided before payment or printing happens.
 */
export class OrderDesk {
  #stock: StockLedger;
  #clock: Clock;
  #payment: PaymentGateway;
  #printer: ReceiptPrinter;
  #cutoffMinutes: number;

  constructor(
    stock: StockLedger,
    clock: Clock,
    payment: PaymentGateway,
    printer: ReceiptPrinter,
    cutoffMinutes = 720,
  ) {
    if (stock == null) throw new Error("A stock ledger is required.");
    if (clock == null) throw new Error("A clock is required.");
    if (payment == null) throw new Error("A payment gateway is required.");
    if (printer == null) throw new Error("A receipt printer is required.");
    if (
      !Number.isInteger(cutoffMinutes) ||
      cutoffMinutes < 0 ||
      cutoffMinutes > 1440
    ) {
      throw new RangeError("Cutoff must be a whole minute in 0..1440.");
    }

    this.#stock = stock;
    this.#clock = clock;
    this.#payment = payment;
    this.#printer = printer;
    this.#cutoffMinutes = cutoffMinutes;
  }

  /**
   * Takes one order: must be before the cutoff, in stock, and paid.
   * Returns (and prints) the receipt text.
   */
  public placeOrder(itemName: string, quantity: number, amountCents: number): string {
    const cleanItem = requireNonBlankText(itemName, "Item name");
    requirePositiveWhole(quantity, "Quantity");
    requireWholeNonNegative(amountCents, "Amount in cents");

    if (this.#clock.nowMinutes() >= this.#cutoffMinutes) {
      throw new Error("Bakery orders are closed for today.");
    }

    const available = this.#stock.available(cleanItem);

    if (available < quantity) {
      throw new Error(
        `Only ${available} x "${cleanItem}" available; cannot take ${quantity}.`,
      );
    }

    const reference = this.#payment.charge(amountCents);
    this.#stock.reserve(cleanItem, quantity);

    const receipt = `${quantity} x ${cleanItem} — ${amountCents} cents (payment ${reference})`;
    this.#printer.print(receipt);
    return receipt;
  }
}
