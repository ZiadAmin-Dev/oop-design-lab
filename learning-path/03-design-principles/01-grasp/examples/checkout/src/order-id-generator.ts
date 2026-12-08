/**
 * Pure fabrication: order-id issuance is not a domain concept,
 * but somebody must own sequence uniqueness — exactly one someone.
 */
export interface OrderIdGenerator {
  nextId(): string;
}

/** Sequential generator: ORD-0001, ORD-0002, ... */
export class SequentialOrderIdGenerator implements OrderIdGenerator {
  #next = 1;

  public nextId(): string {
    const id = `ORD-${String(this.#next).padStart(4, "0")}`;
    this.#next += 1;
    return id;
  }
}
