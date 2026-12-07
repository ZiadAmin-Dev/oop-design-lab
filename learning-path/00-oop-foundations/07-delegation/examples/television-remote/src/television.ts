/**
 * A television: the worker object in this lesson.
 *
 * It owns all TV state (power, channel, volume) and protects it with
 * its own guards. The RemoteControl never touches this state directly —
 * it delegates presses to these methods.
 */
export class Television {
  static readonly MIN_CHANNEL = 1;
  static readonly MAX_CHANNEL = 99;
  static readonly MIN_VOLUME = 0;
  static readonly MAX_VOLUME = 100;

  #isOn = false;
  #channel = Television.MIN_CHANNEL;
  #volume = 10;

  public get isOn(): boolean {
    return this.#isOn;
  }

  public get channel(): number {
    return this.#channel;
  }

  public get volume(): number {
    return this.#volume;
  }

  public turnOn(): void {
    this.#isOn = true;
  }

  public turnOff(): void {
    this.#isOn = false;
  }

  public channelUp(): number {
    this.#requireOn("change channel");
    if (this.#channel < Television.MAX_CHANNEL) {
      this.#channel += 1;
    }
    return this.#channel;
  }

  public channelDown(): number {
    this.#requireOn("change channel");
    if (this.#channel > Television.MIN_CHANNEL) {
      this.#channel -= 1;
    }
    return this.#channel;
  }

  public setVolume(volume: number): number {
    this.#requireOn("set volume");

    if (!Number.isInteger(volume) || volume < Television.MIN_VOLUME || volume > Television.MAX_VOLUME) {
      throw new RangeError(
        `Volume must be a whole number between ${Television.MIN_VOLUME} and ${Television.MAX_VOLUME}.`,
      );
    }

    this.#volume = volume;
    return this.#volume;
  }

  #requireOn(action: string): void {
    if (!this.#isOn) {
      throw new Error(`Cannot ${action} while the television is off.`);
    }
  }
}
