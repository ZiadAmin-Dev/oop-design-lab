/** Shared track-name guard every playable implementation reuses. */
export function validateTrack(track: string): string {
  const clean = track.trim();

  if (clean.length === 0) {
    throw new Error("Track must not be blank.");
  }

  return clean;
}
