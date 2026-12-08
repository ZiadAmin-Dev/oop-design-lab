import type { Bird } from "./bird";

/**
 * Sanctuary registry: depends only on the Bird contract.
 *
 * rollCall() and flyingBirds() work for every present and future
 * bird kind without kind checks — canFly() is the honest query.
 */
export class BirdSanctuary {
  #birds: Bird[] = [];

  public register(bird: Bird): void {
    if (bird == null) {
      throw new Error("A bird is required.");
    }

    const duplicate = this.#birds.some(
      (existing) => existing.name.toLowerCase() === bird.name.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`A bird named "${bird.name}" is already registered.`);
    }

    this.#birds.push(bird);
  }

  public get size(): number {
    return this.#birds.length;
  }

  /** Fresh copy of the roster (birds shared on purpose). */
  public get birds(): readonly Bird[] {
    return [...this.#birds];
  }

  public rollCall(): readonly string[] {
    return this.#birds.map((bird) => bird.describe());
  }

  /** Birds whose contract truthfully says they can fly. */
  public flyingBirds(): readonly Bird[] {
    return this.#birds.filter((bird) => bird.canFly());
  }
}
