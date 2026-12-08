import { requireNonBlankText, requireWholeNonNegative } from "./validation";

/**
 * Parts knowledge the desk needs (business concept; the in-memory
 * implementation here is infrastructure).
 *
 * Injected by CONSTRUCTOR: the desk cannot book a repair without it,
 * so it is required, fail-fast, and immutable after assembly.
 */
export interface PartsStock {
  available(partName: string): number;
  reserve(partName: string, quantity: number): void;
}

/** Default stock used here: counts held in a Map. */
export class InMemoryPartsStock implements PartsStock {
  #stock: Map<string, number>;

  constructor(initialStock: Readonly<Record<string, number>>) {
    this.#stock = new Map();

    for (const [partName, quantity] of Object.entries(initialStock)) {
      const cleanName = requireNonBlankText(partName, "Part name");
      requireWholeNonNegative(quantity, `Stock for "${cleanName}"`);
      this.#stock.set(cleanName, quantity);
    }
  }

  public available(partName: string): number {
    return this.#stock.get(partName.trim()) ?? 0;
  }

  public reserve(partName: string, quantity: number): void {
    const cleanName = requireNonBlankText(partName, "Part name");
    requireWholeNonNegative(quantity, "Quantity");

    const remaining = this.available(cleanName);

    if (quantity > remaining) {
      throw new Error(
        `Only ${remaining} x "${cleanName}" available; cannot reserve ${quantity}.`,
      );
    }

    this.#stock.set(cleanName, remaining - quantity);
  }
}
