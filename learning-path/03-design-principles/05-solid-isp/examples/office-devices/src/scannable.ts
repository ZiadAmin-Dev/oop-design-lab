/** Role interface: I can scan. Nothing more is promised. */
export interface Scannable {
  scan(document: string): string;
}
