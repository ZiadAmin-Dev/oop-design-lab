import type { Playable } from "./playable";
import { validateTrack } from "./validation";

/**
 * Vinyl player: implements ONLY Playable.
 * No recording, no streaming — and no stub methods pretending otherwise.
 */
export class VinylPlayer implements Playable {
  public play(track: string): string {
    const cleanTrack = validateTrack(track);
    return `PLAYING ${cleanTrack} on vinyl`;
  }
}
