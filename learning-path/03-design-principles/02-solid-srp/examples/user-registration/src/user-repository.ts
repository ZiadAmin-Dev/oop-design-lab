import type { User } from "./user";

/**
 * Storage contract: save/find users. How they are stored is
 * volatile mechanism behind this surface (Indirection).
 */
export interface UserRepository {
  save(user: User): void;
  findByUsername(username: string): User | undefined;
}

/** Default repository used here: users held in memory. */
export class InMemoryUserRepository implements UserRepository {
  #users: User[] = [];

  public save(user: User): void {
    if (user == null) {
      throw new Error("A user is required.");
    }

    const duplicate = this.#users.some(
      (existing) =>
        existing.username.toLowerCase() === user.username.toLowerCase(),
    );

    if (duplicate) {
      throw new Error(`Username "${user.username}" is already taken.`);
    }

    this.#users.push(user);
  }

  public findByUsername(username: string): User | undefined {
    const cleanUsername = username.trim().toLowerCase();
    return this.#users.find(
      (user) => user.username.toLowerCase() === cleanUsername,
    );
  }

  public get size(): number {
    return this.#users.length;
  }
}
