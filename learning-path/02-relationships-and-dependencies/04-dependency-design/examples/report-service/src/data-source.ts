/**
 * The data contract: "give me rows."
 *
 * Dependency surface deliberately tiny — one method. Where rows
 * come from (memory here, a file or API in real life) is volatile
 * mechanism and must never leak into ReportService.
 */
export interface DataSource {
  fetchRows(): readonly (readonly string[])[];
}

/**
 * Default source: rows supplied at construction, copied in and out
 * so neither side can mutate the other's copy.
 */
export class StaticRowsDataSource implements DataSource {
  #rows: readonly (readonly string[])[];

  constructor(rows: readonly (readonly string[])[]) {
    if (rows == null) {
      throw new Error("Rows are required.");
    }
    this.#rows = rows.map((row) => [...row]);
  }

  public fetchRows(): readonly (readonly string[])[] {
    return this.#rows.map((row) => [...row]);
  }
}
