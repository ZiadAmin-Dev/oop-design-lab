import { InMemoryFabricStock } from "./fabric-stock";
import { CatalogMeasuringService } from "./measuring-service";
import { MemoryLabelPrinter } from "./label-printer";
import { MemoryAuditLogger } from "./audit-logger";
import { RecordingPaymentGateway } from "./payment-gateway";
import { AlterationDesk } from "./alteration-desk";

/** The assembled tailor shop, inspectable by callers/tests. */
export interface TailorShopAssembly {
  desk: AlterationDesk;
  fabricStock: InMemoryFabricStock;
  printer: MemoryLabelPrinter;
  auditLogger: MemoryAuditLogger;
  defaultPayment: RecordingPaymentGateway;
}

/**
 * Composition Root (manual DI): the one place that knows concrete
 * classes — constructor injection for the core, property injection
 * for the optional audit logger. A container would automate this
 * function; at this size, hand-writing it is clearer.
 */
export function createTailorShop(
  initialStock: Readonly<Record<string, number>> = { Wool: 10, Cotton: 20 },
): TailorShopAssembly {
  const fabricStock = new InMemoryFabricStock(initialStock);
  const measuring = new CatalogMeasuringService();
  const printer = new MemoryLabelPrinter();
  const auditLogger = new MemoryAuditLogger();
  const defaultPayment = new RecordingPaymentGateway();

  const desk = new AlterationDesk(fabricStock, measuring, printer);
  desk.setAuditLogger(auditLogger);

  return { desk, fabricStock, printer, auditLogger, defaultPayment };
}
