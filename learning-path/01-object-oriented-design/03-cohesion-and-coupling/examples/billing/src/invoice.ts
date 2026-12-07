/** Snapshot of one invoice line, handed to callers as copies. */
export interface InvoiceLine {
  readonly description: string;
  readonly unitPrice: number;
  readonly quantity: number;
}

interface MutableLine {
  description: string;
  unitPrice: number;
  quantity: number;
}

/**
 * One invoice. Single cohesive job: own its lines and their rules.
 *
 * Knows: the lines (hidden, copy-out only) and the subtotal.
 * Does: addLine under validation/merge rules.
 * Refuses: blank descriptions, invalid prices/quantities, repricing.
 * Knows nothing about tax rates, formatting, or sending.
 */
export class Invoice {
  #lines: MutableLine[] = [];

  /** Defensive copies of the current lines. */
  public get lines(): readonly InvoiceLine[] {
    return this.#lines.map((line) => ({
      description: line.description,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
    }));
  }

  public get lineCount(): number {
    return this.#lines.length;
  }

  public get subtotal(): number {
    return this.#lines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
  }

  public addLine(description: string, unitPrice: number, quantity = 1): void {
    const cleanDescription = description.trim();

    if (cleanDescription.length === 0) {
      throw new Error("Line description must not be blank.");
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new RangeError("Unit price must be a finite number >= 0.");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError("Quantity must be a positive whole number.");
    }

    const existing = this.#lines.find(
      (line) => line.description === cleanDescription,
    );

    if (existing !== undefined) {
      if (existing.unitPrice !== unitPrice) {
        throw new Error(
          `Line "${cleanDescription}" already exists at a different price.`,
        );
      }
      existing.quantity += quantity;
      return;
    }

    this.#lines.push({ description: cleanDescription, unitPrice, quantity });
  }
}
