import { requireNonBlankText, requirePositiveWhole } from "./validation";

/**
 * How a workshop is delivered (Composition over Inheritance):
 * workshops hold a DeliveryMode collaborator; there is no
 * OnlineWorkshop extends Workshop hierarchy.
 */
export interface DeliveryMode {
  seatLimit(): number;
  placeLabel(): string;
}

/** In a physical room with a stated seat limit. */
export class RoomDeliveryMode implements DeliveryMode {
  #roomLabel: string;
  #seatLimit: number;

  constructor(roomLabel: string, seatLimit: number) {
    requirePositiveWhole(seatLimit, "Seat limit");
    this.#roomLabel = requireNonBlankText(roomLabel, "Room label");
    this.#seatLimit = seatLimit;
  }

  public seatLimit(): number {
    return this.#seatLimit;
  }

  public placeLabel(): string {
    return this.#roomLabel;
  }
}

/** Online delivery: 50 seats unless a smaller cap is chosen. */
export class OnlineDeliveryMode implements DeliveryMode {
  #seatLimit: number;

  constructor(seatLimit = 50) {
    requirePositiveWhole(seatLimit, "Seat limit");
    this.#seatLimit = seatLimit;
  }

  public seatLimit(): number {
    return this.#seatLimit;
  }

  public placeLabel(): string {
    return "Online";
  }
}
