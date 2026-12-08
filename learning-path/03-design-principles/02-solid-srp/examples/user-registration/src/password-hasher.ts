import { createHash } from "node:crypto";

/**
 * Hashing contract: password in, hash out. The algorithm is one
 * reason to change — isolated behind this single method.
 * (Teaching hasher: a fast SHA-256 hex digest for deterministic
 * tests. Real credential storage needs a slow, salted KDF such as
 * bcrypt/argon2 — the contract, not the algorithm, is today's lesson.)
 */
export interface PasswordHasher {
  hash(password: string): string;
}

export class Sha256PasswordHasher implements PasswordHasher {
  public hash(password: string): string {
    const digest = createHash("sha256").update(password).digest("hex");
    return `sha256:${digest}`;
  }
}
