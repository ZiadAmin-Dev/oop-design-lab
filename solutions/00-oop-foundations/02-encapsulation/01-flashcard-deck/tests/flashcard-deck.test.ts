import { describe, expect, it } from "vitest";
import { FlashcardDeck } from "../src/flashcard-deck";

describe("FlashcardDeck construction", () => {
  it("sets the deck name and starts empty", () => {
    const deck = new FlashcardDeck("Spanish basics");

    expect(deck.name).toBe("Spanish basics");
    expect(deck.cards).toEqual([]);
    expect(deck.cardCount).toBe(0);
  });

  it.each(["", "   "])("rejects a blank deck name %j", (name) => {
    expect(() => new FlashcardDeck(name)).toThrowError(/must not be blank/);
  });
});

describe("FlashcardDeck addCard", () => {
  it("adds a card and counts it", () => {
    const deck = new FlashcardDeck("Spanish basics");

    deck.addCard("hola", "hello");

    expect(deck.cards).toEqual([{ front: "hola", back: "hello" }]);
    expect(deck.cardCount).toBe(1);
    expect(deck.hasCard("hola")).toBe(true);
    expect(deck.hasCard("adios")).toBe(false);
  });

  it("rejects a duplicate front and leaves the deck unchanged", () => {
    const deck = new FlashcardDeck("Spanish basics");
    deck.addCard("hola", "hello");

    expect(() => deck.addCard("hola", "hi")).toThrowError(/already exists/);
    expect(deck.cards).toEqual([{ front: "hola", back: "hello" }]);
  });

  it.each(["", "   "])("rejects a blank front %j", (front) => {
    const deck = new FlashcardDeck("Spanish basics");

    expect(() => deck.addCard(front, "hello")).toThrowError(
      /front must not be blank/,
    );
    expect(deck.cardCount).toBe(0);
  });

  it.each(["", "   "])("rejects a blank back %j", (back) => {
    const deck = new FlashcardDeck("Spanish basics");

    expect(() => deck.addCard("hola", back)).toThrowError(
      /back must not be blank/,
    );
    expect(deck.cardCount).toBe(0);
  });
});

describe("FlashcardDeck removeCard", () => {
  it("removes an existing card", () => {
    const deck = new FlashcardDeck("Spanish basics");
    deck.addCard("hola", "hello");
    deck.addCard("gracias", "thank you");

    deck.removeCard("hola");

    expect(deck.cards).toEqual([{ front: "gracias", back: "thank you" }]);
    expect(deck.hasCard("hola")).toBe(false);
  });

  it("rejects removing a missing card and leaves the deck unchanged", () => {
    const deck = new FlashcardDeck("Spanish basics");
    deck.addCard("hola", "hello");

    expect(() => deck.removeCard("adios")).toThrowError(/No card/);
    expect(deck.cardCount).toBe(1);
  });
});

describe("FlashcardDeck encapsulation and identity", () => {
  it("protects internal state: mutating a returned card copy does not change the deck", () => {
    const deck = new FlashcardDeck("Spanish basics");
    deck.addCard("hola", "hello");

    const snapshot = deck.cards as unknown as {
      front: string;
      back: string;
    }[];
    snapshot[0]!.back = "CHANGED";
    snapshot.push({ front: "fake", back: "fake" });

    expect(deck.cards).toEqual([{ front: "hola", back: "hello" }]);
  });

  it("returns fresh copies each time, never the internal cards", () => {
    const deck = new FlashcardDeck("Spanish basics");
    deck.addCard("hola", "hello");

    expect(deck.cards).not.toBe(deck.cards);
    expect(deck.cards[0]).not.toBe(deck.cards[0]);
  });

  it("has no cardCount setter: assigning from outside throws at run time", () => {
    const deck = new FlashcardDeck("Spanish basics");
    deck.addCard("hola", "hello");

    const writable = deck as { cardCount: number };
    expect(() => {
      writable.cardCount = 99;
    }).toThrowError(TypeError);
    expect(deck.cardCount).toBe(1);
  });

  it("keeps decks independent: adding to one deck does not change another", () => {
    const first = new FlashcardDeck("Spanish basics");
    const second = new FlashcardDeck("Spanish basics");

    first.addCard("hola", "hello");

    expect(first.cardCount).toBe(1);
    expect(second.cardCount).toBe(0);
  });

  it("treats two references to the same deck as one object", () => {
    const deck = new FlashcardDeck("Spanish basics");
    const alias = deck;

    alias.addCard("hola", "hello");

    expect(deck.cardCount).toBe(1);
    expect(alias).toBe(deck);
  });
});

describe("FlashcardDeck static createdCount", () => {
  it("increases the shared count for each successful creation", () => {
    const before = FlashcardDeck.createdCount;

    new FlashcardDeck("One");
    new FlashcardDeck("Two");

    expect(FlashcardDeck.createdCount).toBe(before + 2);
  });

  it("does not increase the count for a failed creation", () => {
    const before = FlashcardDeck.createdCount;

    expect(() => new FlashcardDeck("   ")).toThrowError();

    expect(FlashcardDeck.createdCount).toBe(before);
  });
});
