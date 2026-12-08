import { DeliveryMode } from "./delivery-mode";
import { requireNonBlankText } from "./validation";

/**
 * A workshop offering: facts (id/title) plus its delivery terms,
 * composed in through DeliveryMode — Program to an Interface.
 */
export class Workshop {
  #id: string;
  #title: string;
  #mode: DeliveryMode;

  constructor(id: string, title: string, mode: DeliveryMode) {
    if (mode == null) {
      throw new Error("A delivery mode is required.");
    }

    this.#id = requireNonBlankText(id, "Workshop id");
    this.#title = requireNonBlankText(title, "Workshop title");
    this.#mode = mode;
  }

  public get id(): string {
    return this.#id;
  }

  public get title(): string {
    return this.#title;
  }

  /** Least-knowledge access: one hop to the workshop, never to its mode. */
  public seatLimit(): number {
    return this.#mode.seatLimit();
  }

  public placeLabel(): string {
    return this.#mode.placeLabel();
  }
}
