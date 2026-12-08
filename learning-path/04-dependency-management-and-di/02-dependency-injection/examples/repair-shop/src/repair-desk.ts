import { DiagnosticScanner } from "./diagnostic-scanner";
import { InvoicePrinter } from "./invoice-printer";
import { PartsStock } from "./parts-stock";
import { PaymentGateway } from "./payment-gateway";
import { AuditLogger } from "./audit-logger";
import {
  requireNonBlankText,
  requirePositiveWhole,
  requireWholeNonNegative,
} from "./validation";

/**
 * Bike repair booking policy — one class, three injection forms,
 * each chosen deliberately (Lesson §2.3):
 *
 *  - CONSTRUCTOR: parts stock, scanner, invoice printer. Required
 *    for every repair, so the desk is unusable until fully wired.
 *  - PROPERTY (setter): the optional audit logger. Repairs work
 *    with none; setting it after construction is the trade-off.
 *  - METHOD: the payment gateway, supplied per `bookRepair` call —
 *    each customer pays their own way; the desk stores no gateway.
 *
 * Sequencing (least surprise): diagnose, check parts, charge,
 * reserve, print, then audit the success — refusals leave no traces.
 */
export class RepairDesk {
  #parts: PartsStock;
  #scanner: DiagnosticScanner;
  #printer: InvoicePrinter;
  #auditLogger: AuditLogger | undefined;

  constructor(parts: PartsStock, scanner: DiagnosticScanner, printer: InvoicePrinter) {
    if (parts == null) throw new Error("A parts stock is required.");
    if (scanner == null) throw new Error("A diagnostic scanner is required.");
    if (printer == null) throw new Error("An invoice printer is required.");

    this.#parts = parts;
    this.#scanner = scanner;
    this.#printer = printer;
  }

  /** Property injection: attach (or replace) the optional audit logger. */
  public setAuditLogger(logger: AuditLogger): void {
    if (logger == null) throw new Error("An audit logger is required.");

    this.#auditLogger = logger;
  }

  public get hasAuditLogger(): boolean {
    return this.#auditLogger !== undefined;
  }

  /**
   * Books one repair, paid via the per-call method-injected gateway.
   * Returns (and prints) the invoice text.
   */
  public bookRepair(
    bikeLabel: string,
    faultCode: string,
    partName: string,
    partQuantity: number,
    priceCents: number,
    payment: PaymentGateway,
  ): string {
    const cleanBike = requireNonBlankText(bikeLabel, "Bike label");
    const cleanPart = requireNonBlankText(partName, "Part name");
    requirePositiveWhole(partQuantity, "Part quantity");
    requireWholeNonNegative(priceCents, "Price in cents");
    if (payment == null) throw new Error("A payment gateway is required.");

    const diagnosis = this.#scanner.diagnose(faultCode);

    if (this.#parts.available(cleanPart) < partQuantity) {
      throw new Error(
        `Only ${this.#parts.available(cleanPart)} x "${cleanPart}" available.`,
      );
    }

    const reference = payment.charge(priceCents);
    this.#parts.reserve(cleanPart, partQuantity);

    const invoice =
      `Repair ${cleanBike}: ${diagnosis.label} (~${diagnosis.estimatedMinutes} min)` +
      ` — ${priceCents} cents (payment ${reference})`;
    this.#printer.print(invoice);
    this.#auditLogger?.log(`BOOKED ${invoice}`);

    return invoice;
  }
}
