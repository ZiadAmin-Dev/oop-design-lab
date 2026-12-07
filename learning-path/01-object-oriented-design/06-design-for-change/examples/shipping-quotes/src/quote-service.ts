import type { ShippingRatePolicy } from "./shipping-rate-policy";

/** One priced option returned to callers. */
export interface ShipmentQuote {
  readonly option: string;
  readonly price: number;
}

/**
 * Quoting coordinator. Stable job: validate the parcel, ask every
 * injected policy, collect and sort the answers.
 *
 * Volatile job (rates/carriers) lives in the policies. Adding a
 * carrier = passing one more policy here; this class never changes.
 */
export class QuoteService {
  #policies: ShippingRatePolicy[];

  constructor(policies: ShippingRatePolicy[]) {
    if (policies == null || policies.length === 0) {
      throw new Error("At least one shipping rate policy is required.");
    }

    if (policies.some((policy) => policy == null)) {
      throw new Error("Shipping rate policies must not be null.");
    }

    // Copy: later mutation of the caller's array cannot reach in.
    this.#policies = [...policies];
  }

  /** All quotes for a parcel, cheapest first. */
  public quote(weightKg: number, distanceKm: number): readonly ShipmentQuote[] {
    if (!Number.isFinite(weightKg) || weightKg <= 0) {
      throw new RangeError("Parcel weight must be a finite number > 0.");
    }

    if (!Number.isFinite(distanceKm) || distanceKm < 0) {
      throw new RangeError("Distance must be a finite number >= 0.");
    }

    return this.#policies
      .map((policy) => ({
        option: policy.optionName(),
        price: policy.priceFor(weightKg, distanceKm),
      }))
      .sort((a, b) => a.price - b.price);
  }

  /** The cheapest available option for a parcel. */
  public cheapestQuote(weightKg: number, distanceKm: number): ShipmentQuote {
    return this.quote(weightKg, distanceKm)[0]!;
  }
}
