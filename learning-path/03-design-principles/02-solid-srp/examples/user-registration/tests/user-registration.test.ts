import { describe, expect, it } from "vitest";
import { User } from "../src/user";
import { RegistrationValidator } from "../src/registration-validator";
import { Sha256PasswordHasher, type PasswordHasher } from "../src/password-hasher";
import { InMemoryUserRepository, type UserRepository } from "../src/user-repository";
import { LogWelcomeNotifier, type WelcomeNotifier } from "../src/welcome-notifier";
import { RegistrationService } from "../src/registration-service";

function defaultSetup() {
  const repository = new InMemoryUserRepository();
  const notifier = new LogWelcomeNotifier();
  const service = new RegistrationService(
    new RegistrationValidator(),
    new Sha256PasswordHasher(),
    repository,
    notifier,
  );
  return { service, repository, notifier };
}

describe("User facts", () => {
  it("holds trimmed identity and rejects blanks", () => {
    const user = new User(" Nadia ", " nadia@example.com ", "sha256:abc");
    expect(user.username).toBe("Nadia");
    expect(user.email).toBe("nadia@example.com");
    expect(() => new User(" ", "a@b.co", "h")).toThrowError(/must not be blank/);
    expect(() => new User("Nadia", "a@b.co", " ")).toThrowError(/must not be blank/);
  });
});

describe("RegistrationValidator (policy only)", () => {
  const validator = new RegistrationValidator();

  it("accepts a valid sign-up triple", () => {
    expect(() =>
      validator.validate("nadia", "nadia@example.com", "password123"),
    ).not.toThrow();
  });

  it("rejects short usernames, malformed emails, and short passwords", () => {
    expect(() => validator.validate("ab", "nadia@example.com", "password123")).toThrowError(
      /at least 3 characters/,
    );
    expect(() => validator.validate("nadia", "not-an-email", "password123")).toThrowError(
      /name@domain/,
    );
    expect(() => validator.validate("nadia", "nadia@example", "password123")).toThrowError(
      /name@domain/,
    );
    expect(() => validator.validate("nadia", "nadia@example.com", "short")).toThrowError(
      /at least 8 characters/,
    );
  });
});

describe("Sha256PasswordHasher (algorithm only)", () => {
  it("is deterministic and never returns the raw password", () => {
    const hasher = new Sha256PasswordHasher();

    expect(hasher.hash("password123")).toBe(hasher.hash("password123"));
    expect(hasher.hash("password123")).not.toBe("password123");
    expect(hasher.hash("password123")).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(hasher.hash("other-password")).not.toBe(hasher.hash("password123"));
  });
});

describe("InMemoryUserRepository (storage only)", () => {
  it("saves and finds users case-insensitively, rejecting duplicates", () => {
    const repository = new InMemoryUserRepository();
    const user = new User("Nadia", "nadia@example.com", "sha256:x");
    repository.save(user);

    expect(repository.findByUsername("nadia")).toBe(user);
    expect(repository.findByUsername("missing")).toBeUndefined();
    expect(() => repository.save(new User("nadia", "other@example.com", "sha256:y"))).toThrowError(
      /already taken/,
    );
    expect(repository.size).toBe(1);
  });
});

describe("RegistrationService (sequence only, SRP)", () => {
  it("registers end-to-end: hashed password stored, welcome sent once", () => {
    const { service, repository, notifier } = defaultSetup();

    const user = service.register("nadia", "nadia@example.com", "password123");

    expect(user.passwordHash).not.toBe("password123");
    expect(repository.findByUsername("nadia")).toBe(user);
    expect(notifier.messages).toEqual(["Welcome, nadia!"]);
  });

  it("validates -> hashes -> saves -> welcomes, in that order (recording fakes)", () => {
    const calls: string[] = [];
    const hasher: PasswordHasher = {
      hash: (password) => {
        calls.push(`hash:${password}`);
        return "HASHED";
      },
    };
    const repository: UserRepository = {
      save: (user) => calls.push(`save:${user.username}:${user.passwordHash}`),
      findByUsername: () => undefined,
    };
    const notifier: WelcomeNotifier = {
      welcome: (user) => calls.push(`welcome:${user.username}`),
    };

    // A validator subclass records its call, then runs the real rules:
    class RecordingValidator extends RegistrationValidator {
      override validate(username: string, email: string, password: string): void {
        calls.push(`validate:${username}`);
        super.validate(username, email, password);
      }
    }

    const service = new RegistrationService(
      new RecordingValidator(),
      hasher,
      repository,
      notifier,
    );

    const user = service.register("nadia", "nadia@example.com", "password123");

    expect(user.passwordHash).toBe("HASHED");
    expect(calls).toEqual([
      "validate:nadia",
      "hash:password123",
      "save:nadia:HASHED",
      "welcome:nadia",
    ]);
  });

  it("stops at validation: hasher, repository, and notifier are never asked", () => {
    const calls: string[] = [];
    const service = new RegistrationService(
      new RegistrationValidator(),
      {
        hash: () => {
          calls.push("hash");
          return "H";
        },
      },
      {
        save: () => calls.push("save"),
        findByUsername: () => undefined,
      },
      {
        welcome: () => calls.push("welcome"),
      },
    );

    expect(() => service.register("ab", "nadia@example.com", "password123")).toThrowError(
      /at least 3 characters/,
    );
    expect(calls).toEqual([]);
  });

  it("does not welcome when saving fails (duplicate username)", () => {
    const { service, notifier } = defaultSetup();
    service.register("nadia", "nadia@example.com", "password123");

    expect(() =>
      service.register("nadia", "other@example.com", "password456"),
    ).toThrowError(/already taken/);
    expect(notifier.messages).toEqual(["Welcome, nadia!"]); // still exactly one
  });

  it("rejects missing collaborators at construction", () => {
    expect(
      () =>
        new RegistrationService(
          null as unknown as RegistrationValidator,
          new Sha256PasswordHasher(),
          new InMemoryUserRepository(),
          new LogWelcomeNotifier(),
        ),
    ).toThrowError(/validator is required/);
  });
});

describe("LogWelcomeNotifier", () => {
  it("records welcomes and hands out copies", () => {
    const notifier = new LogWelcomeNotifier();
    notifier.welcome(new User("Nadia", "nadia@example.com", "sha256:x"));

    (notifier.messages as string[]).push("forged");

    expect(notifier.messages).toEqual(["Welcome, Nadia!"]);
  });
});
