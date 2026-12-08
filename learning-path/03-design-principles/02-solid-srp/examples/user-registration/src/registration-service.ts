import { User } from "./user";
import { RegistrationValidator } from "./registration-validator";
import type { PasswordHasher } from "./password-hasher";
import type { UserRepository } from "./user-repository";
import type { WelcomeNotifier } from "./welcome-notifier";

/**
 * Registration coordinator. SRP in one sentence: sequence the
 * register-a-user workflow and nothing else.
 *
 * It does not validate (RegistrationValidator), hash
 * (PasswordHasher), store (UserRepository), or announce
 * (WelcomeNotifier) — it tells each expert in fail-fast order:
 * validate -> hash -> create user -> save -> welcome.
 */
export class RegistrationService {
  #validator: RegistrationValidator;
  #hasher: PasswordHasher;
  #repository: UserRepository;
  #notifier: WelcomeNotifier;

  constructor(
    validator: RegistrationValidator,
    hasher: PasswordHasher,
    repository: UserRepository,
    notifier: WelcomeNotifier,
  ) {
    if (validator == null) {
      throw new Error("A registration validator is required.");
    }
    if (hasher == null) {
      throw new Error("A password hasher is required.");
    }
    if (repository == null) {
      throw new Error("A user repository is required.");
    }
    if (notifier == null) {
      throw new Error("A welcome notifier is required.");
    }

    this.#validator = validator;
    this.#hasher = hasher;
    this.#repository = repository;
    this.#notifier = notifier;
  }

  public register(username: string, email: string, password: string): User {
    this.#validator.validate(username, email, password);

    const passwordHash = this.#hasher.hash(password);
    const user = new User(username, email, passwordHash);

    this.#repository.save(user);
    this.#notifier.welcome(user);

    return user;
  }
}
