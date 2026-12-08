import { requireNonBlankText } from "./validation";

/** What the scanner reports for one fault code. */
export interface Diagnosis {
  code: string;
  label: string;
  estimatedMinutes: number;
}

/**
 * Diagnostic scanner: an external device/vendor dependency whose
 * fault catalog the desk must not own.
 *
 * Injected by CONSTRUCTOR alongside the parts stock.
 */
export interface DiagnosticScanner {
  diagnose(faultCode: string): Diagnosis;
}

/** Teaching scanner with a small fixed fault catalog. */
export class CatalogDiagnosticScanner implements DiagnosticScanner {
  static readonly CATALOG: Readonly<Record<string, Diagnosis>> = {
    CHAIN: { code: "CHAIN", label: "Replace the chain", estimatedMinutes: 45 },
    BRAKE: { code: "BRAKE", label: "Adjust the brakes", estimatedMinutes: 30 },
    GEAR: { code: "GEAR", label: "Repair the gears", estimatedMinutes: 60 },
  };

  public diagnose(faultCode: string): Diagnosis {
    const cleanCode = requireNonBlankText(faultCode, "Fault code").toUpperCase();
    const diagnosis = CatalogDiagnosticScanner.CATALOG[cleanCode];

    if (diagnosis === undefined) {
      throw new Error(`Unknown fault code "${cleanCode}".`);
    }

    return { ...diagnosis };
  }
}
