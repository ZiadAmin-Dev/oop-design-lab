/**
 * The bird contract — deliberately narrow.
 *
 * Promises EVERY bird subtype must keep:
 * - move() returns a non-empty description of how THIS bird moves;
 * - describe() is stable: repeated calls agree until state changes;
 * - canFly() answers truthfully for this kind (false is a lawful
 *   answer — flying is NOT promised by being a Bird).
 *
 * Flying is a FlyingBird capability, never a Bird promise: that is
 * what makes Penguin a lawful Bird subtype instead of a violation.
 */
export abstract class Bird {
  #name: string;

  protected constructor(name: string) {
    if (name.trim().length === 0) {
      throw new Error("Bird name must not be blank.");
    }
    this.#name = name.trim();
  }

  public get name(): string {
    return this.#name;
  }

  /** How this bird moves, in its own honest words. */
  public abstract move(): string;

  /** Whether this kind can fly. False is a lawful, promised answer. */
  public abstract canFly(): boolean;

  /** Template over the polymorphic promises above. */
  public describe(): string {
    return `${this.#name}: ${this.move()} (canFly=${this.canFly()})`;
  }
}
