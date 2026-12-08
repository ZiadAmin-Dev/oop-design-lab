import { Shape } from "./shape";

/** Circle: a Shape subtype with its own dimension rule. */
export class CircleShape extends Shape {
  #radius: number;

  constructor(radius: number) {
    Shape.requirePositiveDimension(radius, "Radius");
    super();
    this.#radius = radius;
  }

  public get radius(): number {
    return this.#radius;
  }

  public override area(): number {
    return Math.PI * this.#radius * this.#radius;
  }

  public override perimeter(): number {
    return 2 * Math.PI * this.#radius;
  }

  /** Returns a NEW circle; this one is unchanged. */
  public withRadius(radius: number): CircleShape {
    return new CircleShape(radius);
  }
}
