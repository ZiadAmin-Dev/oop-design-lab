/**
 * One bike in the fleet.
 *
 * Identity is its bike id; the model is descriptive. The bike owns
 * its availability state: only the bike itself can mark it rented
 * out or returned, and invalid transitions are rejected.
 */
export class Bike {
  #bikeId: string;
  #model: string;
  #rentedOut = false;

  constructor(bikeId: string, model: string) {
    if (bikeId.trim().length === 0) {
      throw new Error("Bike id must not be blank.");
    }
    if (model.trim().length === 0) {
      throw new Error("Bike model must not be blank.");
    }

    this.#bikeId = bikeId.trim();
    this.#model = model.trim();
  }

  public get bikeId(): string {
    return this.#bikeId;
  }

  public get model(): string {
    return this.#model;
  }

  public get isRentedOut(): boolean {
    return this.#rentedOut;
  }

  public rentOut(): void {
    if (this.#rentedOut) {
      throw new Error("This bike is already rented out.");
    }
    this.#rentedOut = true;
  }

  public returnBike(): void {
    if (!this.#rentedOut) {
      throw new Error("This bike is not rented out.");
    }
    this.#rentedOut = false;
  }
}
