/**
 * Payment boundary (Protected Variations): the booking service
 * depends on this promise, never on a concrete processor.
 */
export interface PaymentProvider {
  charge(amount: number, buyerName: string): string;
}

/** Card payments: validated charge with a card receipt fragment. */
export class CardPaymentProvider implements PaymentProvider {
  public charge(amount: number, buyerName: string): string {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Charge amount must be a finite number > 0.");
    }
    if (buyerName.trim().length === 0) {
      throw new Error("Buyer name must not be blank.");
    }
    return `CARD charged ${amount} to ${buyerName.trim()}`;
  }
}

/** Cash payments: same contract, cash receipt wording. */
export class CashPaymentProvider implements PaymentProvider {
  public charge(amount: number, buyerName: string): string {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Charge amount must be a finite number > 0.");
    }
    if (buyerName.trim().length === 0) {
      throw new Error("Buyer name must not be blank.");
    }
    return `CASH received ${amount} from ${buyerName.trim()}`;
  }
}
