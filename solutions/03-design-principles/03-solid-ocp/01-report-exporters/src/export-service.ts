import type { TextExporter } from "./exporter";

/**
 * Closed export core: find the exporter by format name, hand it
 * defensive row copies, return its output. New formats arrive as
 * new TextExporter implementations passed at assembly.
 */
export class ExportService {
  #exporters: TextExporter[];

  constructor(exporters: TextExporter[]) {
    if (exporters == null || exporters.length === 0) {
      throw new Error("At least one exporter is required.");
    }

    if (exporters.some((exporter) => exporter == null)) {
      throw new Error("Exporters must not be null.");
    }

    const names = exporters.map((exporter) =>
      exporter.formatName().trim().toLowerCase(),
    );

    if (new Set(names).size !== names.length) {
      throw new Error("Exporter format names must be unique.");
    }

    this.#exporters = [...exporters];
  }

  /** Format names this service can export, in registration order. */
  public formats(): readonly string[] {
    return this.#exporters.map((exporter) => exporter.formatName());
  }

  public exportAs(
    formatName: string,
    rows: readonly (readonly string[])[],
  ): string {
    if (rows == null || rows.length === 0) {
      throw new Error("At least one row (the header) is required to export.");
    }

    const wanted = formatName.trim().toLowerCase();
    const exporter = this.#exporters.find(
      (candidate) => candidate.formatName().trim().toLowerCase() === wanted,
    );

    if (exporter === undefined) {
      throw new Error(`No exporter registered for format "${formatName.trim()}".`);
    }

    // Deep-enough copy: exporter mutation cannot reach caller rows.
    const copiedRows = rows.map((row) => [...row]);
    return exporter.exportRows(copiedRows);
  }
}
