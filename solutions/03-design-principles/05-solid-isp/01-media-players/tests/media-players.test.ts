import { describe, expect, it } from "vitest";
import { VinylPlayer } from "../src/vinyl-player";
import { PodcastRecorder } from "../src/podcast-recorder";
import { SmartSpeaker } from "../src/smart-speaker";
import { PlaybackService } from "../src/playback-service";
import { RecordingService } from "../src/recording-service";
import type { Playable } from "../src/playable";
import type { Recordable } from "../src/recordable";
import type { Streamable } from "../src/streamable";

describe("VinylPlayer (Playable only)", () => {
  it("plays tracks and honestly has no record/stream members", () => {
    const player: Playable = new VinylPlayer();

    expect(player.play("Blue in Green")).toBe("PLAYING Blue in Green on vinyl");
    expect("record" in player).toBe(false);
    expect("stream" in player).toBe(false);
  });

  it("rejects blank tracks", () => {
    expect(() => new VinylPlayer().play(" ")).toThrowError(/must not be blank/);
  });
});

describe("PodcastRecorder (Playable + Recordable)", () => {
  it("plays and records through their separate role references", () => {
    const recorder = new PodcastRecorder();
    const playable: Playable = recorder;
    const recordable: Recordable = recorder;

    expect(playable.play("Episode 9")).toBe("PLAYING podcast Episode 9");
    expect(recordable.record(42)).toBe("RECORDED 42 min podcast");
  });

  it("rejects invalid recording lengths", () => {
    const recorder = new PodcastRecorder();
    expect(() => recorder.record(0)).toThrowError(RangeError);
    expect(() => recorder.record(-5)).toThrowError(RangeError);
    expect(() => recorder.record(Number.NaN)).toThrowError(RangeError);
  });
});

describe("SmartSpeaker (Playable + Streamable)", () => {
  it("plays and streams through separate role references", () => {
    const speaker = new SmartSpeaker();
    const playable: Playable = speaker;
    const streamable: Streamable = speaker;

    expect(playable.play("Jazz Mix")).toBe("PLAYING Jazz Mix on speaker");
    expect(streamable.stream("Radio Cairo")).toBe("STREAMING Radio Cairo");
  });

  it("rejects blank channels", () => {
    expect(() => new SmartSpeaker().stream(" ")).toThrowError(/must not be blank/);
  });
});

describe("role services depend only on the role they use", () => {
  it("PlaybackService works with a vinyl player (no recording needed)", () => {
    const service = new PlaybackService(new VinylPlayer());
    expect(service.playTrack("Kind of Blue")).toBe(
      "PLAYING Kind of Blue on vinyl",
    );
  });

  it("RecordingService works with a podcast recorder and validates first", () => {
    const service = new RecordingService(new PodcastRecorder());
    expect(service.recordEpisode(30)).toBe("RECORDED 30 min podcast");
    expect(() => service.recordEpisode(0)).toThrowError(RangeError);
  });

  it("delegates exactly one role method per service (recording fakes)", () => {
    const calls: string[] = [];
    const playback = new PlaybackService({
      play: (track) => {
        calls.push(`play:${track}`);
        return "P";
      },
    });
    const recording = new RecordingService({
      record: (minutes) => {
        calls.push(`record:${minutes}`);
        return "R";
      },
    });

    expect(playback.playTrack("Song")).toBe("P");
    expect(recording.recordEpisode(12)).toBe("R");
    expect(calls).toEqual(["play:Song", "record:12"]);
  });

  it("services validate before delegating (blank track / bad minutes)", () => {
    const calls: string[] = [];
    const playback = new PlaybackService({
      play: () => {
        calls.push("play");
        return "P";
      },
    });
    const recording = new RecordingService({
      record: () => {
        calls.push("record");
        return "R";
      },
    });

    expect(() => playback.playTrack(" ")).toThrowError(/must not be blank/);
    expect(() => recording.recordEpisode(-1)).toThrowError(RangeError);
    expect(calls).toEqual([]);
  });

  it("rejects null collaborators at construction", () => {
    expect(
      () => new PlaybackService(null as unknown as Playable),
    ).toThrowError(/playable device is required/);
    expect(
      () => new RecordingService(null as unknown as Recordable),
    ).toThrowError(/recordable device is required/);
  });
});
