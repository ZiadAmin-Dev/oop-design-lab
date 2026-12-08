import { Plant } from "./plant";

/**
 * The plant collection. Creator (registers/plants) and Expert
 * (find, thirsty list, size) — nothing about sensors or alerts.
 */
export class Greenhouse {
  #plants: Plant[] = [];

  public registerPlant(name: string, species: string): Plant {
    const plant = new Plant(name, species);

    const duplicate = this.#plants.some(
      (existing) => existing.name.toLowerCase() === plant.name.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`A plant named "${plant.name}" is already registered.`);
    }

    this.#plants.push(plant);
    return plant;
  }

  public get size(): number {
    return this.#plants.length;
  }

  /** Fresh array of plants (objects shared on purpose). */
  public get plants(): readonly Plant[] {
    return [...this.#plants];
  }

  public findByName(name: string): Plant | undefined {
    const cleanName = name.trim().toLowerCase();
    return this.#plants.find(
      (plant) => plant.name.toLowerCase() === cleanName,
    );
  }

  /** Plants whose own thirst meets the threshold ( plant decides). */
  public thirstyPlants(thresholdDays: number): readonly Plant[] {
    return this.#plants.filter((plant) => plant.isThirsty(thresholdDays));
  }
}
