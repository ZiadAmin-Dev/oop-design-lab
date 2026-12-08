import { requireNonBlankText, requireWholeNonNegative } from "./validation";

/**
 * Fabric knowledge (business concept; in-memory impl is infra).
 * Constructor-injected into AlterationDesk: required for every job.
 */
export interface FabricStock {
  available(fabricName: string): number;
  reserve(fabricName: string, meters: number): void;
}

/** Default stock used here: meters held in a Map. */
export class InMemoryFabricStock implements FabricStock {
  #stock: Map<string, number>;

  constructor(initialStock: Readonly<Record<string, number>>) {
    this.#stock = new Map();

    for (const [fabricName, meters] of Object.entries(initialStock)) {
      const cleanName = requireNonBlankText(fabricName, "Fabric name");
      requireWholeNonNegative(meters, `Stock for "${cleanName}"`);
      this.#stock.set(cleanName, meters);
    }
  }

  public available(fabricName: string): number {
    return this.#stock.get(fabricName.trim()) ?? 0;
  }

  public reserve(fabricName: string, meters: number): void {
    const cleanName = requireNonBlankText(fabricName, "Fabric name");
    requireWholeNonNegative(meters, "Meters");

    const remaining = this.available(cleanName);

    if (meters > remaining) {
      throw new Error(
        `Only ${remaining} m of "${cleanName}" available; cannot reserve ${meters}.`,
      );
    }

    this.#stock.set(cleanName, remaining - meters);
  }
}
