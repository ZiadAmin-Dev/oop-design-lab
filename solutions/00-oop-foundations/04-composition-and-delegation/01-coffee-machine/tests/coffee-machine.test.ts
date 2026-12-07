import { describe, expect, it } from "vitest";
import {
  CoffeeMachine,
  type BeanGrinder,
  type Brewer,
  type WaterBoiler,
} from "../src/coffee-machine";
import {
  BurrGrinder,
  PourOverBrewer,
  StandardBoiler,
} from "../src/default-parts";

function defaultMachine(): CoffeeMachine {
  return new CoffeeMachine(new BurrGrinder(), new StandardBoiler(), new PourOverBrewer());
}

describe("CoffeeMachine delegation", () => {
  it("brews by delegating grind, heat, then brew with the default parts", () => {
    expect(defaultMachine().brewCup(250, 18)).toBe(
      "coffee [ground 18g, 250ml @ 93C]",
    );
  });

  it("calls collaborators in order and passes each result to the next", () => {
    const log: string[] = [];
    const grinder: BeanGrinder = {
      grind: (grams) => {
        log.push(`grind:${grams}`);
        return "fresh grounds";
      },
    };
    const boiler: WaterBoiler = {
      heat: (ml) => {
        log.push(`heat:${ml}`);
        return 88;
      },
    };
    const brewer: Brewer = {
      brew: (ground, ml, temp) => {
        log.push(`brew:${ground}:${ml}:${temp}`);
        return "cup";
      },
    };
    const machine = new CoffeeMachine(grinder, boiler, brewer);

    expect(machine.brewCup(200, 15)).toBe("cup");
    expect(log).toEqual(["grind:15", "heat:200", "brew:fresh grounds:200:88"]);
  });

  it("swaps only the brewer to change the cup", () => {
    const machine = new CoffeeMachine(new BurrGrinder(), new StandardBoiler(), {
      brew: () => "espresso",
    });

    expect(machine.brewCup(60, 18)).toBe("espresso");
  });

  it("shares one collaborator instance between two machines", () => {
    const sharedBoiler = new StandardBoiler();
    const make = () =>
      new CoffeeMachine(new BurrGrinder(), sharedBoiler, new PourOverBrewer());

    expect(make().brewCup(100, 10)).toContain("@ 93C");
    expect(make().brewCup(100, 10)).toContain("@ 93C");
  });
});

describe("CoffeeMachine validation", () => {
  it.each([0, -5, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid water amount %s before delegating to any part",
    (waterMl) => {
      const log: string[] = [];
      const machine = new CoffeeMachine(
        {
          grind: () => {
            log.push("grind");
            return "g";
          },
        },
        {
          heat: () => {
            log.push("heat");
            return 90;
          },
        },
        {
          brew: () => {
            log.push("brew");
            return "c";
          },
        },
      );

      expect(() => machine.brewCup(waterMl, 18)).toThrowError(RangeError);
      expect(log).toEqual([]);
    },
  );

  it.each([0, -1, Number.NaN])(
    "rejects invalid bean amount %s before delegating",
    (beanGrams) => {
      expect(() => defaultMachine().brewCup(250, beanGrams)).toThrowError(
        RangeError,
      );
    },
  );

  it("rejects missing collaborators at run time", () => {
    expect(
      () =>
        new CoffeeMachine(
          null as unknown as BeanGrinder,
          new StandardBoiler(),
          new PourOverBrewer(),
        ),
    ).toThrowError(/grinder is required/);

    expect(
      () =>
        new CoffeeMachine(
          new BurrGrinder(),
          new StandardBoiler(),
          null as unknown as Brewer,
        ),
    ).toThrowError(/brewer is required/);
  });
});

describe("default parts", () => {
  it("validates amounts in each part independently", () => {
    expect(() => new BurrGrinder().grind(0)).toThrowError(RangeError);
    expect(() => new StandardBoiler().heat(-1)).toThrowError(RangeError);
    expect(() => new PourOverBrewer().brew("g", 100, Number.NaN)).toThrowError(
      RangeError,
    );
    expect(() => new PourOverBrewer().brew("  ", 100, 93)).toThrowError(
      /must not be blank/,
    );
  });
});
