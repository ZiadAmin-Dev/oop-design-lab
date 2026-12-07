/**
 * Abstract base for rental vehicles: the shared identity contract.
 *
 * Behavioral promise every subtype must keep:
 * - dailyPrice(days) for a whole number of days > 0 returns a
 *   finite price >= 0, repeatably (a query, never a counter);
 * - invalid rental lengths are refused the same way by all kinds.
 */
export abstract class RentalVehicle {
  #plate: string;

  protected constructor(plate: string) {
    if (plate.trim().length === 0) {
      throw new Error("Vehicle plate must not be blank.");
    }
    this.#plate = plate.trim();
  }

  public get plate(): string {
    return this.#plate;
  }

  /** Price for renting this vehicle for the given whole days. */
  public abstract dailyPrice(days: number): number;

  /** The vehicle's kind label ("bicycle" | "car" | "van"). */
  public abstract vehicleKind(): string;

  /** Shared rental-length guard every subtype reuses. */
  protected static requireValidDays(days: number): void {
    if (!Number.isInteger(days) || days <= 0) {
      throw new RangeError("Rental days must be a positive whole number.");
    }
  }
}

/** Bicycle: flat daily rate. */
export class Bicycle extends RentalVehicle {
  static readonly DAILY_RATE = 15;

  constructor(plate: string) {
    super(plate);
  }

  public override vehicleKind(): string {
    return "bicycle";
  }

  public override dailyPrice(days: number): number {
    RentalVehicle.requireValidDays(days);
    return Bicycle.DAILY_RATE * days;
  }
}

/** Car: flat daily rate. */
export class Car extends RentalVehicle {
  static readonly DAILY_RATE = 50;

  constructor(plate: string) {
    super(plate);
  }

  public override vehicleKind(): string {
    return "car";
  }

  public override dailyPrice(days: number): number {
    RentalVehicle.requireValidDays(days);
    return Car.DAILY_RATE * days;
  }
}

/** Van: base rate plus a per-kg cargo rate, per day. */
export class Van extends RentalVehicle {
  static readonly BASE_DAILY_RATE = 80;
  static readonly PER_KG_PER_DAY = 0.5;

  #cargoKg: number;

  constructor(plate: string, cargoKg: number) {
    if (!Number.isFinite(cargoKg) || cargoKg <= 0) {
      throw new RangeError("Cargo capacity must be a finite number > 0.");
    }
    super(plate);
    this.#cargoKg = cargoKg;
  }

  public get cargoKg(): number {
    return this.#cargoKg;
  }

  public override vehicleKind(): string {
    return "van";
  }

  public override dailyPrice(days: number): number {
    RentalVehicle.requireValidDays(days);
    const perDay = Van.BASE_DAILY_RATE + Van.PER_KG_PER_DAY * this.#cargoKg;
    return perDay * days;
  }
}
