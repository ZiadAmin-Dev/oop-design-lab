/** Role interface: I can send a fax. Nothing more is promised. */
export interface Faxable {
  sendFax(number: string, document: string): string;
}
