/** Role interface: I can record for some minutes. One promise only. */
export interface Recordable {
  record(minutes: number): string;
}
