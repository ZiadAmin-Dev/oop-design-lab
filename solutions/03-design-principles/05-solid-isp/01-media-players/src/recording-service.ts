import type { Recordable } from "./recordable";

/**
 * Recording use-case: depends ONLY on Recordable.
 * A vinyl player cannot be passed here — the type system refuses
 * the mismatch before any runtime surprise.
 */
export class RecordingService {
  #recorder: Recordable;

  constructor(recorder: Recordable) {
    if (recorder == null) {
      throw new Error("A recordable device is required.");
    }
    this.#recorder = recorder;
  }

  public recordEpisode(minutes: number): string {
    if (!Number.isFinite(minutes) || minutes <= 0) {
      throw new RangeError("Recording minutes must be a finite number > 0.");
    }

    return this.#recorder.record(minutes);
  }
}
