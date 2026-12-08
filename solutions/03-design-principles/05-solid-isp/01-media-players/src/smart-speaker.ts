import type { Playable } from "./playable";
import type { Streamable } from "./streamable";
import { validateTrack } from "./validation";

/** Smart speaker: plays local tracks and streams channels. */
export class SmartSpeaker implements Playable, Streamable {
  public play(track: string): string {
    return `PLAYING ${validateTrack(track)} on speaker`;
  }

  public stream(channel: string): string {
    const cleanChannel = channel.trim();

    if (cleanChannel.length === 0) {
      throw new Error("Channel must not be blank.");
    }

    return `STREAMING ${cleanChannel}`;
  }
}
