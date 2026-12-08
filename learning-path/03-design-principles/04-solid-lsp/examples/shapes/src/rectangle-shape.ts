import { Shape } from "./shape";

/**
 * Immutable rectangle: dimensions are fixed at birth, and resizing
 * RETURNS A NEW rectangle instead of mutating this one.
 *
 * Immutability is what makes Square (below) a lawful subtype:
 * no sequence of base-legal calls can break the square invariant
 * or surprise a caller holding a rectangle reference.
 */
export class RectangleShape extends Shape {
  #width: number;
  #height: number;

  constructor(width: number, height: number) {
    Shape.requirePositiveDimension(width, "Width");
    Shape.requirePositiveDimension(height, "Height");
    super();
    this.#width = width;
    this.#height = height;
  }

  public get width(): number {
    return this.#width;
  }

  public get height(): number {
    return this.#height;
  }

  public override area(): number {
    return this.#width * this.#height;
  }

  public override perimeter(): number {
    return 2 * (this.#width + this.#height);
  }

  /** Returns a NEW rectangle with this width; this one is unchanged. */
  public withWidth(width: number): RectangleShape {
    return new RectangleShape(width, this.#height);
  }

  /** Returns a NEW rectangle with this height; this one is unchanged. */
  public withHeight(height: number): RectangleShape {
    return new RectangleShape(this.#width, height);
  }
}

/**
 * Square as a lawful subtype: a square IS a rectangle whose width
 * and height happen to be equal *at birth*. Resizing widens the
 * type honestly — withWidth on a square returns a RectangleShape
 * (not a Square), because squareness no longer holds. Promises
 * made through RectangleShape references are never broken.
 */
export class SquareShape extends RectangleShape {
  constructor(side: number) {
    super(side, side);
  }

  public override withWidth(width: number): RectangleShape {
    // Widening may break squareness: return the honest wider type.
    return new RectangleShape(width, this.height);
  }

  public override withHeight(height: number): RectangleShape {
    return new RectangleShape(this.width, height);
  }
}
