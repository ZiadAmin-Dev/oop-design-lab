/** Role interface: I can play a track. Nothing more is promised. */
export interface Playable {
  play(track: string): string;
}
