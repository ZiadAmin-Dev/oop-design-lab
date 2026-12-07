/**
 * One smart light: the leaf worker in this lesson.
 * Owns its on/off state and brightness; guards its own rules.
 */
export class SmartLight {
  static readonly MIN_BRIGHTNESS = 0;
  static readonly MAX_BRIGHTNESS = 100;

  #name: string;
  #isOn = false;
  #brightness: number;

  constructor(name: string, initialBrightness = 100) {
    if (name.trim().length === 0) {
      throw new Error("Light name must not be blank.");
    }

    if (
      !Number.isInteger(initialBrightness) ||
      initialBrightness < SmartLight.MIN_BRIGHTNESS ||
      initialBrightness > SmartLight.MAX_BRIGHTNESS
    ) {
      throw new RangeError(
        `Brightness must be a whole number between ${SmartLight.MIN_BRIGHTNESS} and ${SmartLight.MAX_BRIGHTNESS}.`,
      );
    }

    this.#name = name.trim();
    this.#brightness = initialBrightness;
  }

  public get name(): string {
    return this.#name;
  }

  public get isOn(): boolean {
    return this.#isOn;
  }

  public get brightness(): number {
    return this.#brightness;
  }

  public turnOn(): void {
    this.#isOn = true;
  }

  public turnOff(): void {
    this.#isOn = false;
  }

  public setBrightness(brightness: number): void {
    if (!this.#isOn) {
      throw new Error(`Cannot set brightness on "${this.#name}" while it is off.`);
    }

    if (
      !Number.isInteger(brightness) ||
      brightness < SmartLight.MIN_BRIGHTNESS ||
      brightness > SmartLight.MAX_BRIGHTNESS
    ) {
      throw new RangeError(
        `Brightness must be a whole number between ${SmartLight.MIN_BRIGHTNESS} and ${SmartLight.MAX_BRIGHTNESS}.`,
      );
    }

    this.#brightness = brightness;
  }
}
