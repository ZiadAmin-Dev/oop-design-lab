function requireNonBlank(value: string, name: string): string {
  const clean = value.trim();
  if (clean.length === 0) {
    throw new Error(`${name} must not be blank.`);
  }
  return clean;
}

function requirePositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite number > 0.`);
  }
}

/**
 * Abstract base for repairable appliances.
 *
 * Shared inheritance: the serial-number invariant, the category
 * label, the creation counter, and the base half of every diagnostic
 * report live here once. Subclasses validate their own fields BEFORE
 * calling super(), then contribute only what is genuinely theirs.
 */
export abstract class Appliance {
  // STATIC state: one counter shared by every subclass (learning demo).
  private static _createdCount = 0;

  /** How many appliances have been created in this process (static). */
  public static get createdCount(): number {
    return Appliance._createdCount;
  }

  #serialNumber: string;
  #category: string;

  protected constructor(serialNumber: string, category: string) {
    // Validate before counting: a failed creation is never counted.
    this.#serialNumber = requireNonBlank(serialNumber, "Serial number");
    this.#category = requireNonBlank(category, "Category");
    Appliance._createdCount++;
  }

  public get serialNumber(): string {
    return this.#serialNumber;
  }

  protected get category(): string {
    return this.#category;
  }

  /** Shared base text every subclass report builds on. */
  protected describeBase(): string {
    return `${this.#category} ${this.#serialNumber}`;
  }

  /** Each appliance kind reports its own diagnostic line. */
  public abstract diagnosticReport(): string;
}

export class WashingMachine extends Appliance {
  #capacityKg: number;

  constructor(serialNumber: string, capacityKg: number) {
    // Validate before super(): invalid creations are never counted.
    requirePositive(capacityKg, "Capacity");
    super(serialNumber, "Washing machine");
    this.#capacityKg = capacityKg;
  }

  public get capacityKg(): number {
    return this.#capacityKg;
  }

  public override diagnosticReport(): string {
    return `${this.describeBase()}: capacity ${this.#capacityKg}kg`;
  }
}

export class Refrigerator extends Appliance {
  #temperatureC: number;

  constructor(serialNumber: string, temperatureC: number) {
    if (!Number.isFinite(temperatureC) || temperatureC < -30 || temperatureC > 10) {
      throw new RangeError("Temperature must be a finite number between -30 and 10.");
    }
    super(serialNumber, "Refrigerator");
    this.#temperatureC = temperatureC;
  }

  public get temperatureC(): number {
    return this.#temperatureC;
  }

  public override diagnosticReport(): string {
    return `${this.describeBase()}: set to ${this.#temperatureC}C`;
  }
}
