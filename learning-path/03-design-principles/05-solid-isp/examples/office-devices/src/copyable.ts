/** Role interface: I can copy. Nothing more is promised. */
export interface Copyable {
  copy(document: string): string;
}
