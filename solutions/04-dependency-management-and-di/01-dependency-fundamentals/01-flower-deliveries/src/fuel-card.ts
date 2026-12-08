import { requireWholeNonNegative } from "./validation";

/**
 * Fuel payment: an external vendor dependency. A real fuel-card
 * SDK (network, terms, outages) sits behind this promise.
 */
export interface FuelCard {
  payFuel(amountCents: number): string;
}

/** Teaching stand-in: records payments, can decline the next one. */
export class RecordingFuelCard implements FuelCard {
  #payments: string[] = [];
  #declineNext = false;

  public declineNextPayment(): void {
    this.#declineNext = true;
  }

  public payFuel(amountCents: number): string {
    requireWholeNonNegative(amountCents, "Fuel amount in cents");

    if (this.#declineNext) {
      this.#declineNext = false;
      throw new Error("Fuel payment declined by the demo card.");
    }

    const reference = `FUEL-${this.#payments.length + 1}`;
    this.#payments.push(reference);
    return reference;
  }

  public get payments(): readonly string[] {
    return [...this.#payments];
  }
}
