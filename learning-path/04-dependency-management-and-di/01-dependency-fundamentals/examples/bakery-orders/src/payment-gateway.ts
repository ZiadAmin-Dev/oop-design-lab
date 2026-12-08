import { requireWholeNonNegative } from "./validation";

/**
 * Payment contract. The *vendor* behind a real gateway is external
 * and volatile (SDK, network, terms); the counter depends only on
 * this small promise — Lesson 06's DIP applied to classification.
 */
export interface PaymentGateway {
  charge(amountCents: number): string;
}

/** Teaching stand-in: records charges, can decline the next one. */
export class DemoPaymentGateway implements PaymentGateway {
  #charges: string[] = [];
  #declineNext = false;

  public declineNextCharge(): void {
    this.#declineNext = true;
  }

  public charge(amountCents: number): string {
    requireWholeNonNegative(amountCents, "Amount in cents");

    if (this.#declineNext) {
      this.#declineNext = false;
      throw new Error("Payment declined by the demo gateway.");
    }

    const reference = `PAY-${this.#charges.length + 1}`;
    this.#charges.push(reference);
    return reference;
  }

  public get charges(): readonly string[] {
    return [...this.#charges];
  }
}
