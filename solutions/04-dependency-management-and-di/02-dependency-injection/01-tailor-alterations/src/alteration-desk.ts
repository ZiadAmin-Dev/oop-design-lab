import { FabricStock } from "./fabric-stock";
import { MeasuringService } from "./measuring-service";
import { LabelPrinter } from "./label-printer";
import { PaymentGateway } from "./payment-gateway";
import { AuditLogger } from "./audit-logger";
import {
  requireNonBlankText,
  requirePositiveWhole,
} from "./validation";

/**
 * Tailor alteration policy — three injection forms, chosen by rule:
 *  - CONSTRUCTOR: fabric stock, measuring service, label printer
 *    (required for every job; fail-fast completeness).
 *  - PROPERTY: optional audit logger (works absent; setter trade-off).
 *  - METHOD: payment gateway per `completeAlteration` call (each
 *    customer pays their own way; nothing stored).
 *
 * Sequencing: measure → check fabric → charge the measured fee →
 * reserve → print → audit success. Refusals leave no traces.
 */
export class AlterationDesk {
  #fabric: FabricStock;
  #measuring: MeasuringService;
  #printer: LabelPrinter;
  #auditLogger: AuditLogger | undefined;

  constructor(fabric: FabricStock, measuring: MeasuringService, printer: LabelPrinter) {
    if (fabric == null) throw new Error("A fabric stock is required.");
    if (measuring == null) throw new Error("A measuring service is required.");
    if (printer == null) throw new Error("A label printer is required.");

    this.#fabric = fabric;
    this.#measuring = measuring;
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
   * Completes one alteration, paid via the per-call gateway.
   * The fee comes from measuring, never from the caller.
   */
  public completeAlteration(
    customerName: string,
    garmentCode: string,
    fabricName: string,
    fabricMeters: number,
    payment: PaymentGateway,
  ): string {
    const cleanCustomer = requireNonBlankText(customerName, "Customer name");
    const cleanFabric = requireNonBlankText(fabricName, "Fabric name");
    requirePositiveWhole(fabricMeters, "Fabric meters");
    if (payment == null) throw new Error("A payment gateway is required.");

    const measurement = this.#measuring.measure(garmentCode);

    if (this.#fabric.available(cleanFabric) < fabricMeters) {
      throw new Error(
        `Only ${this.#fabric.available(cleanFabric)} m of "${cleanFabric}" available.`,
      );
    }

    const reference = payment.charge(measurement.feeCents);
    this.#fabric.reserve(cleanFabric, fabricMeters);

    const label =
      `Alteration for ${cleanCustomer}: ${measurement.label}` +
      ` — ${measurement.feeCents} cents (payment ${reference})`;
    this.#printer.print(label);
    this.#auditLogger?.log(`DONE ${label}`);

    return label;
  }
}
