/**
 * Traffic conditions: external information from outside our process.
 * The desk needs the *fact* (roads clear or not), never the feed's
 * vendor protocol.
 */
export interface TrafficFeed {
  trafficClear(): boolean;
}

/** Deterministic teaching feed. */
export class FixedTrafficFeed implements TrafficFeed {
  #clear: boolean;

  constructor(clear = true) {
    this.#clear = clear;
  }

  public setClear(clear: boolean): void {
    this.#clear = clear;
  }

  public trafficClear(): boolean {
    return this.#clear;
  }
}
