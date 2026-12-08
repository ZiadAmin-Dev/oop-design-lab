import { requireNonBlankText } from "./validation";

/** What measuring reports for one garment code, fee included. */
export interface Measurement {
  code: string;
  label: string;
  feeCents: number;
}

/**
 * Measuring service: an external device the desk does not own.
 * Constructor-injected with the always-required core.
 */
export interface MeasuringService {
  measure(garmentCode: string): Measurement;
}

/** Teaching service with a small fixed garment catalog. */
export class CatalogMeasuringService implements MeasuringService {
  static readonly CATALOG: Readonly<Record<string, Measurement>> = {
    COAT: { code: "COAT", label: "Hem a coat", feeCents: 800 },
    DRESS: { code: "DRESS", label: "Alter a dress", feeCents: 500 },
    SHIRT: { code: "SHIRT", label: "Alter a shirt", feeCents: 300 },
  };

  public measure(garmentCode: string): Measurement {
    const cleanCode = requireNonBlankText(garmentCode, "Garment code").toUpperCase();
    const measurement = CatalogMeasuringService.CATALOG[cleanCode];

    if (measurement === undefined) {
      throw new Error(`Unknown garment code "${cleanCode}".`);
    }

    return { ...measurement };
  }
}
