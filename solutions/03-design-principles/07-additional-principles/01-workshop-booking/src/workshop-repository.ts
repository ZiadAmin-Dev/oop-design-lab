import { Workshop } from "./workshop";

/** Catalog storage contract: the service depends on this promise only. */
export interface WorkshopRepository {
  save(workshop: Workshop): void;
  findById(id: string): Workshop | undefined;
}

/** Default repository used here: workshops held in memory. */
export class InMemoryWorkshopRepository implements WorkshopRepository {
  #workshops: Workshop[] = [];

  public save(workshop: Workshop): void {
    if (workshop == null) {
      throw new Error("A workshop is required.");
    }

    const duplicate = this.#workshops.some(
      (existing) => existing.id.toLowerCase() === workshop.id.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`A workshop with id "${workshop.id}" is already registered.`);
    }

    this.#workshops.push(workshop);
  }

  public findById(id: string): Workshop | undefined {
    const cleanId = id.trim().toLowerCase();
    return this.#workshops.find(
      (workshop) => workshop.id.toLowerCase() === cleanId,
    );
  }
}
