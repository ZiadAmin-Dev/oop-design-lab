import { describe, expect, it } from "vitest";
import { BankAccount } from "../src/bank-account";

function createAccount(openingBalance = 100): BankAccount {
  return new BankAccount("123456", "Sara Haddad", openingBalance);
}

describe("BankAccount construction", () => {
  it("sets identity, owner, and opening balance from valid values", () => {
    const account = new BankAccount("123456", "Sara Haddad", 250);

    expect(account.accountNumber).toBe("123456");
    expect(account.ownerName).toBe("Sara Haddad");
    expect(account.balance).toBe(250);
  });

  it.each(["", "12345", "1234567", "12A456", "      "])(
    "rejects invalid account number %j",
    (accountNumber) => {
      expect(
        () => new BankAccount(accountNumber, "Sara Haddad", 0),
      ).toThrowError(/exactly 6 digits/);
    },
  );

  it.each(["", "   "])("rejects blank owner name %j", (ownerName) => {
    expect(() => new BankAccount("123456", ownerName, 0)).toThrowError(
      /must not be blank/,
    );
  });

  it("rejects a negative opening balance", () => {
    expect(() => new BankAccount("123456", "Sara Haddad", -1)).toThrowError(
      RangeError,
    );
  });

  it("rejects a NaN opening balance", () => {
    expect(
      () => new BankAccount("123456", "Sara Haddad", Number.NaN),
    ).toThrowError(RangeError);
  });
});

describe("BankAccount deposit", () => {
  it("increases the balance for a valid amount", () => {
    const account = createAccount(100);

    account.deposit(50);

    expect(account.balance).toBe(150);
  });

  it.each([0, -10, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid deposit amount %s and leaves the balance unchanged",
    (amount) => {
      const account = createAccount(100);

      expect(() => account.deposit(amount)).toThrowError(RangeError);
      expect(account.balance).toBe(100);
    },
  );
});

describe("BankAccount withdraw", () => {
  it("decreases the balance for a valid amount", () => {
    const account = createAccount(100);

    account.withdraw(40);

    expect(account.balance).toBe(60);
  });

  it("rejects an amount above the balance and leaves it unchanged", () => {
    const account = createAccount(100);

    expect(() => account.withdraw(101)).toThrowError(/Insufficient funds/);
    expect(account.balance).toBe(100);
  });

  it.each([0, -5, Number.NaN])(
    "rejects invalid withdrawal amount %s and leaves the balance unchanged",
    (amount) => {
      const account = createAccount(100);

      expect(() => account.withdraw(amount)).toThrowError(RangeError);
      expect(account.balance).toBe(100);
    },
  );
});

describe("BankAccount identity", () => {
  it("keeps instance state independent: depositing into one account does not change the other", () => {
    const saraAccount = new BankAccount("123456", "Sara Haddad", 100);
    const omarAccount = new BankAccount("654321", "Omar Adel", 500);

    saraAccount.deposit(25);

    expect(saraAccount.balance).toBe(125);
    expect(omarAccount.balance).toBe(500);
  });

  it("treats two references to the same account as one object: depositing through an alias changes the balance seen through the original", () => {
    const account = createAccount(100);
    const alias = account; // same object, second name — not a second account

    alias.deposit(50);

    expect(account.balance).toBe(150);
    expect(alias).toBe(account);
  });

  it("has no balance setter: assigning to balance from outside throws at run time", () => {
    const account = createAccount(100);

    // The cast silences the compiler for this one deliberate misuse;
    // at run time there is only a getter, so the assignment throws.
    const writable = account as { balance: number };
    expect(() => {
      writable.balance = -5;
    }).toThrowError(TypeError);
    expect(account.balance).toBe(100);
  });
});

describe("BankAccount static createdCount", () => {
  it("increases the shared count for each successful creation", () => {
    // Read the counter before/after instead of expecting an absolute
    // number: static state is shared, so other tests may add to it.
    const before = BankAccount.createdCount;

    createAccount();
    createAccount();

    expect(BankAccount.createdCount).toBe(before + 2);
  });

  it("does not increase the count for a failed creation", () => {
    const before = BankAccount.createdCount;

    expect(() => new BankAccount("bad", "Sara Haddad", 0)).toThrowError();

    expect(BankAccount.createdCount).toBe(before);
  });
});
