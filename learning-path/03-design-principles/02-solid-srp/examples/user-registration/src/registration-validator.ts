/**
 * Sign-up policy: the rules a registration must satisfy.
 * One reason to change: registration policy.
 */
export class RegistrationValidator {
  public validate(username: string, email: string, password: string): void {
    if (username.trim().length < 3) {
      throw new Error("Username must be at least 3 characters long.");
    }

    const cleanEmail = email.trim();
    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      throw new Error("Email must look like name@domain.tld.");
    }

    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters long.");
    }
  }
}
