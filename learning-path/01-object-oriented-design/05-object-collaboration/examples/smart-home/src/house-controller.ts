import { Room } from "./room";

/**
 * Whole-house coordinator.
 *
 * GOOD collaboration (one hop at a time):
 *   controller -> room.turnOnAllLights() -> each light.turnOn()
 *
 * Callers never write controller -> room -> bulbs chains. The
 * controller finds the room and TELLS it; the room tells its lights.
 * Internal structure (rooms hold lights) stays inside each owner.
 */
export class HouseController {
  #rooms: Room[] = [];

  /** Creates and adds a room (the controller is the room's Creator). */
  public addRoom(name: string): Room {
    const room = new Room(name);

    const duplicate = this.#rooms.some(
      (existing) => existing.name.toLowerCase() === room.name.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`A room named "${room.name}" already exists.`);
    }

    this.#rooms.push(room);
    return room;
  }

  public get roomCount(): number {
    return this.#rooms.length;
  }

  /** Tells one room to turn on all its lights; returns how many are on. */
  public turnOnRoomLights(roomName: string): number {
    return this.#findRoom(roomName).turnOnAllLights();
  }

  public turnOffRoomLights(roomName: string): void {
    this.#findRoom(roomName).turnOffAllLights();
  }

  /** Total lights on across the whole house. */
  public lightsOnCount(): number {
    return this.#rooms.reduce(
      (sum, room) => sum + room.lightsOnCount,
      0,
    );
  }

  #findRoom(name: string): Room {
    const cleanName = name.trim().toLowerCase();
    const room = this.#rooms.find(
      (candidate) => candidate.name.toLowerCase() === cleanName,
    );

    if (room === undefined) {
      throw new Error(`No room named "${name.trim()}" exists.`);
    }

    return room;
  }
}
