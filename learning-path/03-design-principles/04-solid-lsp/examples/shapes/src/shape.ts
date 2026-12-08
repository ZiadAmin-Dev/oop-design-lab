/**
 * The shape contract. LSP promises every subtype must keep:
 *
 * - area()/perimeter() return finite numbers >= 0 for valid state;
 * - repeated calls without intervening resizing return the SAME
 *   values (queries never drift — the history promise);
 * - invalid dimensions are refused at construction, identically
 *   by every subtype (preconditions never strengthened silently).
 */
export abstract class Shape {
  public abstract area(): number;

  public abstract perimeter(): number;

  /** Template built on the polymorphic promises above. */
  public describe(): string {
    return `${this.constructor.name}: area=${this.area().toFixed(2)}, perimeter=${this.perimeter().toFixed(2)}`;
  }

  protected static requirePositiveDimension(value: number, label: string): void {
    if (!Number.isFinite(value) || value <= 0) {
      throw new RangeError(`${label} must be a finite number > 0.`);
    }
  }
}
