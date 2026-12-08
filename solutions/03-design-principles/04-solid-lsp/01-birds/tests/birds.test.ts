import { describe, expect, it } from "vitest";
import { Bird } from "../src/bird";
import { Sparrow, Eagle, FlyingBird } from "../src/flying-bird";
import { Penguin } from "../src/penguin";
import { BirdSanctuary } from "../src/bird-sanctuary";

describe("Bird contract through base references (LSP)", () => {
  it("every bird moves and answers canFly truthfully, repeatably", () => {
    const birds: Bird[] = [
      new Sparrow("Pip"),
      new Eagle("Aquila"),
      new Penguin("Pippa"),
    ];

    expect(birds.map((b) => b.move())).toEqual([
      "flies and chirps",
      "soars",
      "swims and waddles",
    ]);
    expect(birds.map((b) => b.canFly())).toEqual([true, true, false]);

    for (const bird of birds) {
      expect(bird.move()).toBe(bird.move()); // queries never drift
      expect(bird.describe()).toContain(bird.name);
      expect(bird.describe()).toContain(bird.move());
    }
  });

  it("penguin honors the Bird promise instead of breaking a flight promise it never made", () => {
    const penguin: Bird = new Penguin("Pippa");

    expect(penguin.move()).toBe("swims and waddles");
    expect(penguin.canFly()).toBe(false);
    // Not a FlyingBird: flight is simply not on its contract.
    expect(penguin).toBeInstanceOf(Bird);
    expect(penguin).not.toBeInstanceOf(FlyingBird);
  });

  it("flying birds offer fly() only at their own (narrower) type", () => {
    const sparrow = new Sparrow("Pip");
    const eagle = new Eagle("Aquila");

    expect(sparrow).toBeInstanceOf(FlyingBird);
    expect(sparrow.fly()).toBe("flies gracefully");
    expect(eagle.fly()).toBe("soars on thermals");
  });

  it("rejects blank names in every subtype via the base constructor", () => {
    expect(() => new Sparrow(" ")).toThrowError(/must not be blank/);
    expect(() => new Eagle("")).toThrowError(/must not be blank/);
    expect(() => new Penguin("  ")).toThrowError(/must not be blank/);
  });
});

describe("BirdSanctuary over mixed birds", () => {
  function filledSanctuary(): BirdSanctuary {
    const sanctuary = new BirdSanctuary();
    sanctuary.register(new Sparrow("Pip"));
    sanctuary.register(new Penguin("Pippa"));
    sanctuary.register(new Eagle("Aquila"));
    return sanctuary;
  }

  it("roll-calls every bird through the base contract, in order", () => {
    expect(filledSanctuary().rollCall()).toEqual([
      "Pip: flies and chirps (canFly=true)",
      "Pippa: swims and waddles (canFly=false)",
      "Aquila: soars (canFly=true)",
    ]);
  });

  it("filters flying birds polymorphically, no kind checks", () => {
    const fliers = filledSanctuary().flyingBirds();
    expect(fliers.map((b) => b.name)).toEqual(["Pip", "Aquila"]);
  });

  it("rejects duplicates and null birds; roster copies protect its list", () => {
    const sanctuary = filledSanctuary();

    expect(() => sanctuary.register(new Penguin("pip"))).toThrowError(
      /already registered/,
    );
    expect(() => sanctuary.register(null as unknown as Bird)).toThrowError(
      /bird is required/,
    );

    (sanctuary.birds as Bird[]).push(new Sparrow("Fake"));
    expect(sanctuary.size).toBe(3);
  });
});
