import type { Shape } from "./shape";

/**
 * A canvas of shapes. Depends ONLY on the Shape contract,
 * so every subtype — present and future — works here unchanged,
 * provided it honors the LSP promises in shape.ts.
 */
export class Canvas {
  #shapes: Shape[] = [];

  public addShape(shape: Shape): void {
    if (shape == null) {
      throw new Error("A shape is required.");
    }
    this.#shapes.push(shape);
  }

  public get size(): number {
    return this.#shapes.length;
  }

  /** Fresh copy of the shape list (shapes themselves are immutable). */
  public get shapes(): readonly Shape[] {
    return [...this.#shapes];
  }

  public totalArea(): number {
    return this.#shapes.reduce((sum, shape) => sum + shape.area(), 0);
  }

  /** Largest-area shape; refuses an empty canvas. */
  public largestShape(): Shape {
    if (this.#shapes.length === 0) {
      throw new Error("An empty canvas has no largest shape.");
    }

    return this.#shapes.reduce((largest, shape) =>
      shape.area() > largest.area() ? shape : largest,
    );
  }
}
