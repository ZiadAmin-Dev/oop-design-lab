import { describe, expect, it } from "vitest";
import { Shape } from "../src/shape";
import { RectangleShape, SquareShape } from "../src/rectangle-shape";
import { CircleShape } from "../src/circle-shape";
import { Canvas } from "../src/canvas";

describe("RectangleShape contract", () => {
  it("computes area/perimeter and resizes by returning new rectangles", () => {
    const rectangle = new RectangleShape(4, 5);

    expect(rectangle.area()).toBe(20);
    expect(rectangle.perimeter()).toBe(18);

    const wider = rectangle.withWidth(6);
    expect(wider).not.toBe(rectangle);
    expect(wider.area()).toBe(30);
    expect(rectangle.width).toBe(4); // original untouched (history promise)

    const taller = rectangle.withHeight(10);
    expect(taller.area()).toBe(40);
    expect(rectangle.height).toBe(5);
  });

  it("rejects invalid dimensions at construction", () => {
    expect(() => new RectangleShape(0, 5)).toThrowError(RangeError);
    expect(() => new RectangleShape(4, Number.NaN)).toThrowError(RangeError);
    expect(() => new RectangleShape(4, 5).withWidth(-1)).toThrowError(RangeError);
  });
});

describe("SquareShape as lawful subtype (LSP)", () => {
  it("is usable as a RectangleShape with every promise intact", () => {
    const asRectangle: RectangleShape = new SquareShape(4);

    expect(asRectangle.area()).toBe(16);
    expect(asRectangle.perimeter()).toBe(16);
    expect(asRectangle.width).toBe(4);
    expect(asRectangle.height).toBe(4);
  });

  it("withWidth widens HONESTLY to a RectangleShape instead of breaking squareness or lying", () => {
    const square = new SquareShape(4);

    const widened: RectangleShape = square.withWidth(6);

    expect(widened).toBeInstanceOf(RectangleShape);
    expect(widened).not.toBeInstanceOf(SquareShape);
    expect(widened.width).toBe(6);
    expect(widened.height).toBe(4);
    expect(widened.area()).toBe(24);
    expect(square.width).toBe(4); // original square unchanged
  });

  it("withHeight similarly widens honestly, and an equal resize stays a square-sized rectangle", () => {
    const square = new SquareShape(4);

    const taller = square.withHeight(9);
    expect(taller).not.toBeInstanceOf(SquareShape);
    expect(taller.width).toBe(4);
    expect(taller.height).toBe(9);

    const same = square.withWidth(4);
    expect(same.width).toBe(4);
    expect(same.height).toBe(4);
    expect(same.area()).toBe(16);
  });

  it("rejects invalid sides through the shared guard", () => {
    expect(() => new SquareShape(0)).toThrowError(RangeError);
    expect(() => new SquareShape(Number.POSITIVE_INFINITY)).toThrowError(RangeError);
  });
});

describe("CircleShape contract", () => {
  it("computes area/perimeter and resizes immutably", () => {
    const circle = new CircleShape(2);

    expect(circle.area()).toBeCloseTo(Math.PI * 4);
    expect(circle.perimeter()).toBeCloseTo(2 * Math.PI * 2);

    const bigger = circle.withRadius(3);
    expect(bigger.area()).toBeCloseTo(Math.PI * 9);
    expect(circle.radius).toBe(2);
  });
});

describe("LSP contract loop: every subtype through a Shape reference", () => {
  it("keeps finite >= 0 answers, stable across repeated queries", () => {
    const shapes: Shape[] = [
      new RectangleShape(4, 5),
      new SquareShape(4),
      new CircleShape(2),
    ];

    for (const shape of shapes) {
      const area1 = shape.area();
      const area2 = shape.area();
      const perimeter = shape.perimeter();

      expect(Number.isFinite(area1)).toBe(true);
      expect(area1).toBeGreaterThanOrEqual(0);
      expect(area2).toBe(area1); // history: queries never drift
      expect(Number.isFinite(perimeter)).toBe(true);
      expect(perimeter).toBeGreaterThanOrEqual(0);
      expect(shape.describe()).toContain("area=");
    }
  });
});

describe("Canvas over mixed subtypes", () => {
  it("totals and picks largest through the Shape contract only", () => {
    const canvas = new Canvas();
    const square = new SquareShape(4); // 16
    canvas.addShape(new RectangleShape(4, 5)); // 20
    canvas.addShape(square);
    canvas.addShape(new CircleShape(2)); // ~12.57

    expect(canvas.size).toBe(3);
    expect(canvas.totalArea()).toBeCloseTo(20 + 16 + Math.PI * 4);
    expect(canvas.largestShape()).toBeInstanceOf(RectangleShape);
    expect(canvas.largestShape().area()).toBe(20);
  });

  it("refuses null shapes and largest-on-empty", () => {
    const canvas = new Canvas();
    expect(() => canvas.addShape(null as unknown as Shape)).toThrowError(
      /shape is required/,
    );
    expect(() => canvas.largestShape()).toThrowError(/empty canvas/);
    expect(canvas.totalArea()).toBe(0);
  });
});
