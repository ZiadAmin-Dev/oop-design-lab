/** Step contract: turn beans into ground beans. */
export interface BeanGrinder {
  grind(amountGrams: number): string;
}

/** Step contract: heat water, reporting the reached temperature. */
export interface WaterBoiler {
  heat(amountMl: number): number;
}

/** Step contract: brew ground beans and hot water into a cup. */
export interface Brewer {
  brew(groundBeans: string, waterMl: number, temperature: number): string;
}

/**
 * A coffee machine built by COMPOSITION.
 *
 * It HAS-A grinder, a boiler, and a brewer — supplied from outside —
 * and DELEGATES brewing to them in order: grind, heat, brew.
 * The machine itself knows sequencing and input validation only;
 * each part can be swapped without touching the others.
 */
export class CoffeeMachine {
  #grinder: BeanGrinder;
  #boiler: WaterBoiler;
  #brewer: Brewer;

  constructor(grinder: BeanGrinder, boiler: WaterBoiler, brewer: Brewer) {
    // Runtime guards for JavaScript callers who bypass the types.
    if (grinder == null) throw new Error("A bean grinder is required.");
    if (boiler == null) throw new Error("A water boiler is required.");
    if (brewer == null) throw new Error("A brewer is required.");

    this.#grinder = grinder;
    this.#boiler = boiler;
    this.#brewer = brewer;
  }

  /**
   * Brews one cup by delegating: grind the beans, heat the water,
   * then hand both results to the brewer.
   */
  public brewCup(waterMl: number, beanGrams: number): string {
    if (!Number.isFinite(waterMl) || waterMl <= 0) {
      throw new RangeError("Water amount must be a finite number > 0.");
    }

    if (!Number.isFinite(beanGrams) || beanGrams <= 0) {
      throw new RangeError("Bean amount must be a finite number > 0.");
    }

    const groundBeans = this.#grinder.grind(beanGrams);
    const temperature = this.#boiler.heat(waterMl);

    return this.#brewer.brew(groundBeans, waterMl, temperature);
  }
}
