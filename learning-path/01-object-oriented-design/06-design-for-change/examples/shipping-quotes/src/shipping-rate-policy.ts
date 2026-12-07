/**
 * The variation point: how one shipping option prices a parcel.
 *
 * Volatility (rates, carriers, surcharges) lives behind this small
 * contract. Adding an option means adding an implementation —
 * the quoting service never changes.
 */
export interface ShippingRatePolicy {
  optionName(): string;
  priceFor(weightKg: number, distanceKm: number): number;
}

function requireFiniteNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite number >= 0.`);
  }
}

/** Standard shipping: base fee + per-kg + per-km. */
export class StandardShippingPolicy implements ShippingRatePolicy {
  #baseFee: number;
  #perKg: number;
  #perKm: number;

  constructor(baseFee = 5, perKg = 1, perKm = 0.05) {
    requireFiniteNonNegative(baseFee, "Base fee");
    requireFiniteNonNegative(perKg, "Per-kg rate");
    requireFiniteNonNegative(perKm, "Per-km rate");

    this.#baseFee = baseFee;
    this.#perKg = perKg;
    this.#perKm = perKm;
  }

  public optionName(): string {
    return "standard";
  }

  public priceFor(weightKg: number, distanceKm: number): number {
    return this.#baseFee + this.#perKg * weightKg + this.#perKm * distanceKm;
  }
}

/** Express shipping: standard-shaped pricing at a validated multiplier. */
export class ExpressShippingPolicy implements ShippingRatePolicy {
  #baseFee: number;
  #perKg: number;
  #perKm: number;
  #multiplier: number;

  constructor(baseFee = 8, perKg = 1.5, perKm = 0.08, multiplier = 1.8) {
    requireFiniteNonNegative(baseFee, "Base fee");
    requireFiniteNonNegative(perKg, "Per-kg rate");
    requireFiniteNonNegative(perKm, "Per-km rate");

    if (!Number.isFinite(multiplier) || multiplier <= 0) {
      throw new RangeError("Express multiplier must be a finite number > 0.");
    }

    this.#baseFee = baseFee;
    this.#perKg = perKg;
    this.#perKm = perKm;
    this.#multiplier = multiplier;
  }

  public optionName(): string {
    return "express";
  }

  public priceFor(weightKg: number, distanceKm: number): number {
    const standardShape =
      this.#baseFee + this.#perKg * weightKg + this.#perKm * distanceKm;
    return standardShape * this.#multiplier;
  }
}
