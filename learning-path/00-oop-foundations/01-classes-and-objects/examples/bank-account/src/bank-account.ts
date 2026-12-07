/**
 * One bank account. The class is only the definition; each object created
 * with `new BankAccount(...)` is one account with its own state.
 */
export class BankAccount {
  // STATIC state: this field belongs to the class, not to one object.
  // Every account shares the same counter. This is a learning demo only —
  // see the lesson's design review before using global counters for real data.
  private static _createdCount = 0;

  /** How many accounts have been created in this process (static). */
  public static get createdCount(): number {
    return BankAccount._createdCount;
  }

  // Identity: `readonly` is enforced by the TypeScript compiler.
  public readonly accountNumber: string;

  // Descriptive state: also fixed at creation in this small example.
  public readonly ownerName: string;

  // Mutable state, hidden at RUN TIME with a JavaScript private field (#).
  // Outside code can read it through the getter below; it cannot assign it
  // directly, because no setter exists.
  #balance: number;

  /** The current balance. Read-only from outside the class. */
  public get balance(): number {
    return this.#balance;
  }

  /**
   * Creates one account. Creation is the moment invariants are checked:
   * an invalid account should not exist at all.
   */
  constructor(
    accountNumber: string,
    ownerName: string,
    openingBalance: number,
  ) {
    if (!/^[0-9]{6}$/.test(accountNumber)) {
      throw new Error("Account number must be exactly 6 digits.");
    }

    if (ownerName.trim().length === 0) {
      throw new Error("Owner name must not be blank.");
    }

    // Number.isFinite also rejects NaN and Infinity, which plain
    // comparisons would let slip through (`NaN < 0` is false!).
    if (!Number.isFinite(openingBalance) || openingBalance < 0) {
      throw new RangeError("Opening balance must be a finite number >= 0.");
    }

    this.accountNumber = accountNumber;
    this.ownerName = ownerName.trim();
    this.#balance = openingBalance;

    // Count only successful creations.
    BankAccount._createdCount++;
  }

  public deposit(amount: number): void {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Deposit amount must be a finite number > 0.");
    }

    this.#balance += amount;
  }

  public withdraw(amount: number): void {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Withdrawal amount must be a finite number > 0.");
    }

    if (amount > this.#balance) {
      // The balance is left unchanged: a failed operation does not
      // leave the object in a partial or invalid state.
      throw new Error(
        "Insufficient funds: the amount is greater than the balance.",
      );
    }

    this.#balance -= amount;
  }
}
