import { SmartLight } from "./smart-light";

/**
 * One room: a collaborator that owns its lights.
 *
 * Callers talk to the ROOM (turnOnAllLights), never through it to
 * individual bulbs. The room delegates to each light internally —
 * one hop from outside, structure hidden inside.
 */
export class Room {
  #name: string;
  #lights: SmartLight[] = [];

  constructor(name: string) {
    if (name.trim().length === 0) {
      throw new Error("Room name must not be blank.");
    }
    this.#name = name.trim();
  }

  public get name(): string {
    return this.#name;
  }

  /** Creates and adds a light (the room is the light's Creator). */
  public addLight(name: string, initialBrightness?: number): SmartLight {
    const light = new SmartLight(name, initialBrightness);

    const duplicate = this.#lights.some(
      (existing) => existing.name.toLowerCase() === light.name.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`A light named "${light.name}" already exists in "${this.#name}".`);
    }

    this.#lights.push(light);
    return light;
  }

  public get lightCount(): number {
    return this.#lights.length;
  }

  public get lightsOnCount(): number {
    return this.#lights.filter((light) => light.isOn).length;
  }

  /** Delegates to every light in this room. */
  public turnOnAllLights(): number {
    for (const light of this.#lights) {
      light.turnOn();
    }
    return this.lightsOnCount;
  }

  public turnOffAllLights(): void {
    for (const light of this.#lights) {
      light.turnOff();
    }
  }

  public findLight(name: string): SmartLight | undefined {
    const cleanName = name.trim().toLowerCase();
    return this.#lights.find(
      (light) => light.name.toLowerCase() === cleanName,
    );
  }
}
