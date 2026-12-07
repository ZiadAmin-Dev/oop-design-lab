import { describe, expect, it } from "vitest";
import { Circle, Rectangle, Shape, Square } from "../src/shapes";

describe("Circle", () => {
  it("computes area and perimeter from the radius", () => {
    const circle = new Circle(2);

    expect(circle.area()).toBeCloseTo(Math.PI * 4);
    expect(circle.perimeter()).toBeCloseTo(2 * Math.PI * 2);
  });
});

describe("Rectangle", () => {
  it("computes area and perimeter from width and height", () => {
    const rectangle = new Rectangle(3, 4);

    expect(rectangle.area()).toBe(12);
    expect(rectangle.perimeter()).toBe(14);
  });
});

describe("Square", () => {
  it("is a Rectangle with equal sides and reuses its behavior", () => {
    const square: Rectangle = new Square(5);

    expect(square).toBeInstanceOf(Rectangle);
    expect(square.area()).toBe(25);
    expect(square.perimeter()).toBe(20);
  });
});

describe("polymorphism through Shape", () => {
  it("dispatches area() to each actual subclass in a base-typed list", () => {
    const shapes: Shape[] = [new Circle(1), new Rectangle(2, 3), new Square(4)];

    const totalArea = shapes.reduce((sum, shape) => sum + shape.area(), 0);

    expect(totalArea).toBeCloseTo(Math.PI + 6 + 16);
  });
});

describe("dimension validation", () => {
  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid circle radius %s",
    (radius) => {
      expect(() => new Circle(radius)).toThrowError(RangeError);
    },
  );

  it.each([0, -2, Number.NaN])(
    "rejects invalid rectangle width %s",
    (width) => {
      expect(() => new Rectangle(width, 3)).toThrowError(RangeError);
    },
  );

  it.each([0, -2, Number.NaN])(
    "rejects invalid rectangle height %s",
    (height) => {
      expect(() => new Rectangle(3, height)).toThrowError(RangeError);
    },
  );

  it("rejects an invalid square side", () => {
    expect(() => new Square(0)).toThrowError(RangeError);
  });

  it("has no radius setter: assigning from outside throws at run time", () => {
    const circle = new Circle(2);

    const writable = circle as { radius: number };
    expect(() => {
      writable.radius = -9;
    }).toThrowError(TypeError);
    expect(circle.radius).toBe(2);
  });
});

describe("static createdCount", () => {
  it("counts successful creations across all subclasses", () => {
    const before = Shape.createdCount;

    new Circle(1);
    new Rectangle(1, 2);
    new Square(3);

    expect(Shape.createdCount).toBe(before + 3);
  });

  it("does not count a failed creation (validation runs before super())", () => {
    const before = Shape.createdCount;

    expect(() => new Circle(-1)).toThrowError(RangeError);

    expect(Shape.createdCount).toBe(before);
  });
});
