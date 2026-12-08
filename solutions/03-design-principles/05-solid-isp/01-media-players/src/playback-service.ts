import type { Playable } from "./playable";
import { validateTrack } from "./validation";

/**
 * Playback use-case: depends ONLY on Playable.
 * Any playable device (vinyl, podcast, speaker, fake) works here.
 */
export class PlaybackService {
  #player: Playable;

  constructor(player: Playable) {
    if (player == null) {
      throw new Error("A playable device is required.");
    }
    this.#player = player;
  }

  public playTrack(track: string): string {
    return this.#player.play(validateTrack(track));
  }
}
