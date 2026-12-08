/** Role interface: I can stream a channel. Nothing more is promised. */
export interface Streamable {
  stream(channel: string): string;
}
