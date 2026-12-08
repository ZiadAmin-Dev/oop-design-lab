import { MemoryAuditLogger } from "./audit-logger";
import { CatalogDiagnosticScanner } from "./diagnostic-scanner";
import { InMemoryPartsStock } from "./parts-stock";
import { MemoryInvoicePrinter } from "./invoice-printer";
import { RecordingPaymentGateway } from "./payment-gateway";
import { RepairDesk } from "./repair-desk";

/**
 * The assembled candidate shop, handed back to the caller/tests so
 * every runtime face stays inspectable.
 */
export interface RepairShopAssembly {
  desk: RepairDesk;
  partsStock: InMemoryPartsStock;
  printer: MemoryInvoicePrinter;
  auditLogger: MemoryAuditLogger;
  defaultPayment: RecordingPaymentGateway;
}

/**
 * Composition Root (manual DI): the ONE place that knows concrete
 * classes and wires the graph — constructor injection for the core,
 * property injection for the optional logger. Everything else in
 * the system depends only on contracts (Lesson §2.4).
 *
 * A DI container (Lesson §2.5) would automate exactly this function;
 * at this graph size writing it by hand is clearer and sufficient.
 */
export function createRepairShop(
  initialStock: Readonly<Record<string, number>> = { Chain: 3, BrakePad: 4 },
): RepairShopAssembly {
  const partsStock = new InMemoryPartsStock(initialStock);
  const scanner = new CatalogDiagnosticScanner();
  const printer = new MemoryInvoicePrinter();
  const auditLogger = new MemoryAuditLogger();
  const defaultPayment = new RecordingPaymentGateway();

  const desk = new RepairDesk(partsStock, scanner, printer);
  desk.setAuditLogger(auditLogger);

  return { desk, partsStock, printer, auditLogger, defaultPayment };
}
