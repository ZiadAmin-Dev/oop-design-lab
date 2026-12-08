import { Order } from "./order";
import type { PaymentProvider } from "./payment-provider";
import type { OrderIdGenerator } from "./order-id-generator";
import type { OrderRepository } from "./order-repository";
import type { ReceiptFormatter } from "./receipt-formatter";

/**
 * The checkout Controller (GRASP): handles the system event
 * "place this order" by coordinating — and only coordinating.
 *
 * It computes no subtotals (Order is the expert), charges no cards
 * itself (PaymentProvider), invents no ids (OrderIdGenerator),
 * stores nothing (OrderRepository), and formats nothing itself
 * (ReceiptFormatter). Sequence: charge first, then place, save,
 * format — a failed charge leaves the order open and unsaved.
 */
export class PlaceOrderService {
  #paymentProvider: PaymentProvider;
  #idGenerator: OrderIdGenerator;
  #repository: OrderRepository;
  #formatter: ReceiptFormatter;

  constructor(
    paymentProvider: PaymentProvider,
    idGenerator: OrderIdGenerator,
    repository: OrderRepository,
    formatter: ReceiptFormatter,
  ) {
    if (paymentProvider == null) {
      throw new Error("A payment provider is required.");
    }
    if (idGenerator == null) {
      throw new Error("An order id generator is required.");
    }
    if (repository == null) {
      throw new Error("An order repository is required.");
    }
    if (formatter == null) {
      throw new Error("A receipt formatter is required.");
    }

    this.#paymentProvider = paymentProvider;
    this.#idGenerator = idGenerator;
    this.#repository = repository;
    this.#formatter = formatter;
  }

  /** Starts a checkout: a fresh order with a generated id. */
  public beginCheckout(customerName: string): Order {
    return new Order(this.#idGenerator.nextId(), customerName);
  }

  /**
   * Places an order end-to-end and returns its receipt.
   * The order itself refuses placement when empty or already placed
   * — the service sequences, the order decides via place().
   */
  public placeOrder(order: Order): string {
    if (order == null) {
      throw new Error("An order is required.");
    }

    // The order itself refuses here (empty / already placed) before
    // any collaborator is asked to spend work.
    order.assertCanBePlaced();

    const paymentReceipt = this.#paymentProvider.charge(
      order.subtotal,
      order.customerName,
    );

    order.place();
    this.#repository.save(order);

    return this.#formatter.format(order, paymentReceipt);
  }
}
