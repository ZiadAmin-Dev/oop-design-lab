/**
 * The variation point: one report format.
 *
 * The contract carries ROW DETAIL (not a pre-rendered string) so
 * each exporter owns its format completely: CSV joining, JSON
 * encoding, and Markdown tables are different mechanisms.
 */
export interface TextExporter {
  formatName(): string;
  exportRows(rows: readonly (readonly string[])[]): string;
}

/** Comma-joined rows, one per line (teaching simplification: no quoting). */
export class CsvExporter implements TextExporter {
  public formatName(): string {
    return "csv";
  }

  public exportRows(rows: readonly (readonly string[])[]): string {
    return rows.map((row) => row.join(",")).join("\n");
  }
}

/** JSON encoding of the row arrays. */
export class JsonExporter implements TextExporter {
  public formatName(): string {
    return "json";
  }

  public exportRows(rows: readonly (readonly string[])[]): string {
    return JSON.stringify(rows);
  }
}

/**
 * Markdown table: first row is the header, then a --- separator,
 * then the remaining rows. Requires at least the header row —
 * the service guarantees non-empty rows before delegating.
 */
export class MarkdownExporter implements TextExporter {
  public formatName(): string {
    return "markdown";
  }

  public exportRows(rows: readonly (readonly string[])[]): string {
    const [header, ...body] = rows;
    const separator = header!.map(() => "---");

    const lines = [
      `| ${header!.join(" | ")} |`,
      `| ${separator.join(" | ")} |`,
      ...body.map((row) => `| ${row.join(" | ")} |`),
    ];

    return lines.join("\n");
  }
}
