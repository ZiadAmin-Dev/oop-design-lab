/**
 * One plant. Cohesive job: its own identity and thirst state.
 * Knows days since watering; refuses invalid thresholds;
 * resets only through water().
 */
export class Plant {
  #name: string;
  #species: string;
  #daysSinceWatered = 0;

  constructor(name: string, species: string) {
    if (name.trim().length === 0) {
      throw new Error("Plant name must not be blank.");
    }
    if (species.trim().length === 0) {
      throw new Error("Plant species must not be blank.");
    }

    this.#name = name.trim();
    this.#species = species.trim();
  }

  public get name(): string {
    return this.#name;
  }

  public get species(): string {
    return this.#species;
  }

  public get daysSinceWatered(): number {
    return this.#daysSinceWatered;
  }

  /** Advances thirst by one day. */
  public advanceDay(): void {
    this.#daysSinceWatered += 1;
  }

  /** Drinks: thirst resets to zero. */
  public water(): void {
    this.#daysSinceWatered = 0;
  }

  /** Expert answer: thirsty once days reach the threshold. */
  public isThirsty(thresholdDays: number): boolean {
    if (!Number.isInteger(thresholdDays) || thresholdDays < 0) {
      throw new RangeError("Thirst threshold must be a whole number >= 0.");
    }

    return this.#daysSinceWatered >= thresholdDays;
  }
}
