import { Bird } from "./bird";

/**
 * A bird that can fly. Adds the fly() capability BELOW the Bird
 * contract — extra behavior subtypes may offer, never required
 * of every bird.
 */
export abstract class FlyingBird extends Bird {
  public override canFly(): boolean {
    return true;
  }

  /** Flight, available only where flight was promised. */
  public abstract fly(): string;
}

/** Sparrow: flies and chirps. */
export class Sparrow extends FlyingBird {
  constructor(name: string) {
    super(name);
  }

  public override move(): string {
    return "flies and chirps";
  }

  public override fly(): string {
    return "flies gracefully";
  }
}

/** Eagle: flies and soars. */
export class Eagle extends FlyingBird {
  constructor(name: string) {
    super(name);
  }

  public override move(): string {
    return "soars";
  }

  public override fly(): string {
    return "soars on thermals";
  }
}
