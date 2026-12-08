/**
 * Payment boundary (Protected Variations + Indirection):
 * checkout depends on this promise, never on a concrete processor.
 */
export interface PaymentProvider {
  charge(amount: number, customerName: string): string;
}

/** Card payments: validates amount/customer, returns a receipt fragment. */
export class CardPaymentProvider implements PaymentProvider {
  public charge(amount: number, customerName: string): string {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Charge amount must be a finite number > 0.");
    }

    if (customerName.trim().length === 0) {
      throw new Error("Customer name must not be blank.");
    }

    return `CARD charged ${amount} to ${customerName.trim()}`;
  }
}

/** Cash payments: validated the same way, different receipt. */
export class CashPaymentProvider implements PaymentProvider {
  public charge(amount: number, customerName: string): string {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Charge amount must be a finite number > 0.");
    }

    if (customerName.trim().length === 0) {
      throw new Error("Customer name must not be blank.");
    }

    return `CASH received ${amount} from ${customerName.trim()}`;
  }
}
