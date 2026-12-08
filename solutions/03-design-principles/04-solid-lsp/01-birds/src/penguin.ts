import { Bird } from "./bird";

/**
 * Penguin: a lawful Bird subtype.
 *
 * It does NOT extend FlyingBird and offers no fly() — because the
 * Bird contract never promised flight, only honest movement.
 * canFly() === false is the promise kept, not broken.
 */
export class Penguin extends Bird {
  constructor(name: string) {
    super(name);
  }

  public override move(): string {
    return "swims and waddles";
  }

  public override canFly(): boolean {
    return false;
  }
}
