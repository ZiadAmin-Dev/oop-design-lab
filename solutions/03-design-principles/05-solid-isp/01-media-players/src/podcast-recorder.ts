import type { Playable } from "./playable";
import type { Recordable } from "./recordable";
import { validateTrack } from "./validation";

/** Podcast recorder: plays and records — two honest roles. */
export class PodcastRecorder implements Playable, Recordable {
  public play(track: string): string {
    return `PLAYING podcast ${validateTrack(track)}`;
  }

  public record(minutes: number): string {
    if (!Number.isFinite(minutes) || minutes <= 0) {
      throw new RangeError("Recording minutes must be a finite number > 0.");
    }

    return `RECORDED ${minutes} min podcast`;
  }
}
