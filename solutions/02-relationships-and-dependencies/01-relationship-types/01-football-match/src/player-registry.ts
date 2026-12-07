import { Player } from "./player";

/**
 * Aggregation: the registry holds players it does not own.
 * Players can be registered here, removed, and used elsewhere —
 * their lifecycle is independent of this collection.
 */
export class PlayerRegistry {
  #players: Player[] = [];

  public registerPlayer(player: Player): void {
    if (player == null) {
      throw new Error("A player is required.");
    }

    const duplicate = this.#players.some(
      (existing) => existing.name.toLowerCase() === player.name.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`Player "${player.name}" is already registered.`);
    }

    this.#players.push(player);
  }

  public findByName(name: string): Player | undefined {
    const cleanName = name.trim().toLowerCase();
    return this.#players.find(
      (player) => player.name.toLowerCase() === cleanName,
    );
  }

  /** Removes and returns the player — the player survives untouched. */
  public removePlayer(name: string): Player | undefined {
    const cleanName = name.trim().toLowerCase();
    const index = this.#players.findIndex(
      (player) => player.name.toLowerCase() === cleanName,
    );

    if (index === -1) {
      return undefined;
    }

    return this.#players.splice(index, 1)[0];
  }

  public get players(): readonly Player[] {
    return [...this.#players];
  }

  public get size(): number {
    return this.#players.length;
  }
}
