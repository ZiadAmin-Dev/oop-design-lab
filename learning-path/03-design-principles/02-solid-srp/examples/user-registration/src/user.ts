/**
 * A registered user: identity facts only.
 *
 * SRP note: User owns *who this is* (trimmed username/email and the
 * password hash supplied at creation). It does not validate sign-up
 * policy, hash passwords, store itself, or send anything.
 */
export class User {
  #username: string;
  #email: string;
  #passwordHash: string;

  constructor(username: string, email: string, passwordHash: string) {
    if (username.trim().length === 0) {
      throw new Error("Username must not be blank.");
    }
    if (email.trim().length === 0) {
      throw new Error("Email must not be blank.");
    }
    if (passwordHash.trim().length === 0) {
      throw new Error("Password hash must not be blank.");
    }

    this.#username = username.trim();
    this.#email = email.trim();
    this.#passwordHash = passwordHash.trim();
  }

  public get username(): string {
    return this.#username;
  }

  public get email(): string {
    return this.#email;
  }

  public get passwordHash(): string {
    return this.#passwordHash;
  }
}
