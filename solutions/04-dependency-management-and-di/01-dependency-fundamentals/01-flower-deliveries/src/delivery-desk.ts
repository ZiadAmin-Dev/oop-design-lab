import { FuelCard } from "./fuel-card";
import { LabelPrinter } from "./label-printer";
import { TrafficFeed } from "./traffic-feed";
import { VanRoster } from "./van-roster";
import { requireNonBlankText, requirePositiveWhole } from "./validation";

/**
 * Flower delivery policy (business core).
 *
 * Visible contracts at the boundary, classified:
 *   VanRoster    — business/internal resource (one van)
 *   TrafficFeed  — external information service
 *   FuelCard     — external vendor (payment)
 *   LabelPrinter — infrastructure device (printing)
 *
 * Sequencing (least surprise): every refusal — no van, heavy
 * traffic — is decided before fuel is paid or a label printed.
 */
export class DeliveryDesk {
  #van: VanRoster;
  #traffic: TrafficFeed;
  #fuelCard: FuelCard;
  #printer: LabelPrinter;
  #centsPerKm: number;

  constructor(
    van: VanRoster,
    traffic: TrafficFeed,
    fuelCard: FuelCard,
    printer: LabelPrinter,
    centsPerKm = 40,
  ) {
    if (van == null) throw new Error("A van roster is required.");
    if (traffic == null) throw new Error("A traffic feed is required.");
    if (fuelCard == null) throw new Error("A fuel card is required.");
    if (printer == null) throw new Error("A label printer is required.");
    requirePositiveWhole(centsPerKm, "Cents per km");

    this.#van = van;
    this.#traffic = traffic;
    this.#fuelCard = fuelCard;
    this.#printer = printer;
    this.#centsPerKm = centsPerKm;
  }

  /**
   * Dispatches one delivery: needs the van, clear traffic, and paid
   * fuel. Returns (and prints) the delivery label text.
   */
  public placeDelivery(addressLabel: string, distanceKm: number): string {
    const cleanAddress = requireNonBlankText(addressLabel, "Address label");
    requirePositiveWhole(distanceKm, "Distance in km");

    if (!this.#van.vanAvailable()) {
      throw new Error("No van is available for a delivery.");
    }

    if (!this.#traffic.trafficClear()) {
      throw new Error("Traffic is too heavy for a delivery right now.");
    }

    const fuelCents = distanceKm * this.#centsPerKm;
    const reference = this.#fuelCard.payFuel(fuelCents);
    this.#van.markVanUsed();

    const label = `Delivery to ${cleanAddress} — ${distanceKm} km (fuel ${reference})`;
    this.#printer.print(label);
    return label;
  }
}
