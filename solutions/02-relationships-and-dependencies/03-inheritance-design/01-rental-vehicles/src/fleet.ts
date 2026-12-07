import type { RentalVehicle } from "./vehicle";

/** One priced quote for one vehicle. */
export interface VehicleQuote {
  readonly plate: string;
  readonly kind: string;
  readonly price: number;
}

/**
 * The fleet: collection of every vehicle kind behind one base type.
 * Quoting delegates dailyPrice to each vehicle — no kind branches,
 * no kind knowledge in this class beyond the base contract.
 */
export class Fleet {
  #vehicles: RentalVehicle[] = [];

  public registerVehicle(vehicle: RentalVehicle): void {
    if (vehicle == null) {
      throw new Error("A vehicle is required.");
    }

    const duplicate = this.#vehicles.some(
      (existing) => existing.plate.toLowerCase() === vehicle.plate.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`A vehicle with plate "${vehicle.plate}" is already registered.`);
    }

    this.#vehicles.push(vehicle);
  }

  public findByPlate(plate: string): RentalVehicle | undefined {
    const cleanPlate = plate.trim().toLowerCase();
    return this.#vehicles.find(
      (vehicle) => vehicle.plate.toLowerCase() === cleanPlate,
    );
  }

  public get size(): number {
    return this.#vehicles.length;
  }

  /** Quotes for a rental length, cheapest first. */
  public quoteFleet(days: number): readonly VehicleQuote[] {
    return this.#vehicles
      .map((vehicle) => ({
        plate: vehicle.plate,
        kind: vehicle.vehicleKind(),
        price: vehicle.dailyPrice(days),
      }))
      .sort((a, b) => a.price - b.price);
  }

  /** Sum of every vehicle's price for the rental length. */
  public totalQuotes(days: number): number {
    return this.quoteFleet(days).reduce((sum, quote) => sum + quote.price, 0);
  }
}
