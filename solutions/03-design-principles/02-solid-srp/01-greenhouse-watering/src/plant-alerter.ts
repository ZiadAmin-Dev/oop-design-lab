/**
 * Announcement contract for watering alerts.
 * Delivery is somebody else's volatile job — one method here.
 */
export interface PlantAlerter {
  alert(message: string): void;
}

/** Default alerter used here: records messages in a log. */
export class LogPlantAlerter implements PlantAlerter {
  #messages: string[] = [];

  public alert(message: string): void {
    this.#messages.push(message);
  }

  public get messages(): readonly string[] {
    return [...this.#messages];
  }
}
