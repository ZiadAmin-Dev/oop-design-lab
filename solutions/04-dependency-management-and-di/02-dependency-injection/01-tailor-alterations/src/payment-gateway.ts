import { requireWholeNonNegative } from "./validation";

/**
 * Payment promise supplied PER JOB (method injection): each
 * customer pays their own way at completion; the desk stores none.
 */
export interface PaymentGateway {
  charge(amountCents: number): string;
}

/** Teaching stand-in: records charges, can decline the next one. */
export class RecordingPaymentGateway implements PaymentGateway {
  #charges: string[] = [];
  #declineNext = false;

  public declineNextCharge(): void {
    this.#declineNext = true;
  }

  public charge(amountCents: number): string {
    requireWholeNonNegative(amountCents, "Amount in cents");

    if (this.#declineNext) {
      this.#declineNext = false;
      throw new Error("Payment declined by the recording gateway.");
    }

    const reference = `PAY-${this.#charges.length + 1}`;
    this.#charges.push(reference);
    return reference;
  }

  public get charges(): readonly string[] {
    return [...this.#charges];
  }
}
