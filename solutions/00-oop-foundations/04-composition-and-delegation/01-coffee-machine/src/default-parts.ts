import type { BeanGrinder, Brewer, WaterBoiler } from "./coffee-machine";

function requirePositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite number > 0.`);
  }
}

/** Default grinder: reports the ground amount it was given. */
export class BurrGrinder implements BeanGrinder {
  public grind(amountGrams: number): string {
    requirePositive(amountGrams, "Bean amount");
    return `ground ${amountGrams}g`;
  }
}

/** Default boiler: heats any amount to a fixed 93°C in this sample. */
export class StandardBoiler implements WaterBoiler {
  public heat(amountMl: number): number {
    requirePositive(amountMl, "Water amount");
    return 93;
  }
}

/** Default brewer: pour-over style description of the cup. */
export class PourOverBrewer implements Brewer {
  public brew(groundBeans: string, waterMl: number, temperature: number): string {
    requirePositive(waterMl, "Water amount");
    requirePositive(temperature, "Temperature");

    if (groundBeans.trim().length === 0) {
      throw new Error("Ground beans must not be blank.");
    }

    return `coffee [${groundBeans}, ${waterMl}ml @ ${temperature}C]`;
  }
}
