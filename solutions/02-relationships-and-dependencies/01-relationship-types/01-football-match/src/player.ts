/**
 * One player: an independent aggregate part. Players exist before
 * registration and survive removal from any registry unchanged.
 */
export class Player {
  #name: string;
  #shirtNumber: number;

  constructor(name: string, shirtNumber: number) {
    if (name.trim().length === 0) {
      throw new Error("Player name must not be blank.");
    }

    if (!Number.isInteger(shirtNumber) || shirtNumber < 1 || shirtNumber > 99) {
      throw new RangeError("Shirt number must be a whole number between 1 and 99.");
    }

    this.#name = name.trim();
    this.#shirtNumber = shirtNumber;
  }

  public get name(): string {
    return this.#name;
  }

  public get shirtNumber(): number {
    return this.#shirtNumber;
  }
}
