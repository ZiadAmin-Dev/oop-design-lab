/** Role interface: I can print. Nothing more is promised. */
export interface Printable {
  print(document: string): string;
}
