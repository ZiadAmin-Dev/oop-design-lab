/**
 * Collaborator contract: how much tax a subtotal carries.
 * Tax rules change for tax reasons only — behind this contract.
 */
export interface TaxPolicy {
  taxFor(subtotal: number): number;
}

/** Value-added tax at a validated percentage rate. */
export class VatTaxPolicy implements TaxPolicy {
  #ratePercent: number;

  constructor(ratePercent: number) {
    if (!Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 100) {
      throw new RangeError("Tax rate percent must be between 0 and 100.");
    }
    this.#ratePercent = ratePercent;
  }

  public taxFor(subtotal: number): number {
    return subtotal * (this.#ratePercent / 100);
  }
}
