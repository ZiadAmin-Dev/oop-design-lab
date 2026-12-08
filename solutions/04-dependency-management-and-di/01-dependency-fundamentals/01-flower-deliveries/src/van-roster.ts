/**
 * Van availability: a business/internal resource concept.
 * The in-memory roster here is infrastructure; a dispatch board
 * could stand behind the same contract.
 */
export interface VanRoster {
  vanAvailable(): boolean;
  markVanUsed(): void;
}

/** One-van teaching roster. */
export class InMemoryVanRoster implements VanRoster {
  #available: boolean;

  constructor(initiallyAvailable = true) {
    this.#available = initiallyAvailable;
  }

  public vanAvailable(): boolean {
    return this.#available;
  }

  public markVanUsed(): void {
    this.#available = false;
  }

  /** Returns the van to service (demo/test convenience). */
  public releaseVan(): void {
    this.#available = true;
  }
}
