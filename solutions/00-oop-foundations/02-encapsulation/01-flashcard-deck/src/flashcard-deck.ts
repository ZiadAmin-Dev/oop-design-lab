/**
 * A snapshot of one flashcard, handed to callers.
 * Snapshots are copies: changing one never changes the deck.
 */
export interface Flashcard {
  readonly front: string;
  readonly back: string;
}

/**
 * A deck of flashcards.
 *
 * Callers use behavior — addCard, removeCard, hasCard — and read-only
 * views (cards, cardCount). The internal list is runtime-private and
 * is never handed out; cards getter returns fresh copies.
 */
export class FlashcardDeck {
  // STATIC counter (learning demo): shared by the class, not per deck.
  // Critique: a global creation count is order-dependent in tests and
  // says nothing per learner or subject — real software should keep
  // such statistics in a catalogue/report, not on the deck itself.
  private static _createdCount = 0;

  /** How many decks have been created in this process (static). */
  public static get createdCount(): number {
    return FlashcardDeck._createdCount;
  }

  /** Deck name: descriptive state, fixed at creation. */
  public readonly name: string;

  #cards: Flashcard[] = [];

  /** Defensive copies of the current cards — safe to inspect. */
  public get cards(): readonly Flashcard[] {
    return this.#cards.map((card) => ({ front: card.front, back: card.back }));
  }

  /** Number of cards in the deck. Read-only from outside. */
  public get cardCount(): number {
    return this.#cards.length;
  }

  constructor(name: string) {
    if (name.trim().length === 0) {
      throw new Error("Deck name must not be blank.");
    }

    this.name = name.trim();

    // Count only successful creations.
    FlashcardDeck._createdCount++;
  }

  public addCard(front: string, back: string): void {
    const cleanFront = front.trim();
    const cleanBack = back.trim();

    if (cleanFront.length === 0) {
      throw new Error("Card front must not be blank.");
    }

    if (cleanBack.length === 0) {
      throw new Error("Card back must not be blank.");
    }

    if (this.#cards.some((card) => card.front === cleanFront)) {
      // Throw before changing anything: the deck stays exactly as it was.
      throw new Error(`A card with front "${cleanFront}" already exists.`);
    }

    this.#cards.push({ front: cleanFront, back: cleanBack });
  }

  public removeCard(front: string): void {
    const cleanFront = front.trim();

    if (cleanFront.length === 0) {
      throw new Error("Card front must not be blank.");
    }

    const index = this.#cards.findIndex((card) => card.front === cleanFront);

    if (index === -1) {
      throw new Error(`No card with front "${cleanFront}" exists.`);
    }

    this.#cards.splice(index, 1);
  }

  public hasCard(front: string): boolean {
    const cleanFront = front.trim();

    if (cleanFront.length === 0) {
      return false;
    }

    return this.#cards.some((card) => card.front === cleanFront);
  }
}
