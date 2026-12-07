function requirePositiveDimension(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite number > 0.`);
  }
}

/**
 * Abstract base for shapes. Subclasses share the creation counter
 * (incremented here, so subclasses validate *before* calling super())
 * and must implement area() and perimeter().
 */
export abstract class Shape {
  // STATIC state: one counter shared by every subclass (learning demo).
  private static _createdCount = 0;

  /** How many shapes have been created in this process (static). */
  public static get createdCount(): number {
    return Shape._createdCount;
  }

  protected constructor() {
    Shape._createdCount++;
  }

  public abstract area(): number;

  public abstract perimeter(): number;
}

export class Circle extends Shape {
  // #private + getter only: radius cannot be assigned from outside,
  // not even at run time via a cast (readonly alone would not stop that).
  #radius: number;

  constructor(radius: number) {
    // Validate before super(): a failed creation is never counted
    // and no half-built object escapes the constructor.
    requirePositiveDimension(radius, "Radius");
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
}

export class Rectangle extends Shape {
  #width: number;
  #height: number;

  constructor(width: number, height: number) {
    requirePositiveDimension(width, "Width");
    requirePositiveDimension(height, "Height");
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
}

/**
 * A square is a rectangle with equal sides. It reuses Rectangle's
 * behavior unchanged — a behavioral subtype, not a copy-paste.
 */
export class Square extends Rectangle {
  constructor(side: number) {
    super(side, side);
  }
}
