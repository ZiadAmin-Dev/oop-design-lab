import { describe, expect, it } from "vitest";
import {
  CsvExporter,
  JsonExporter,
  MarkdownExporter,
  type TextExporter,
} from "../src/exporter";
import { ExportService } from "../src/export-service";

const ROWS = [
  ["Name", "Score"],
  ["Nadia", "95"],
  ["Omar", "80"],
];

function defaultService(): ExportService {
  return new ExportService([
    new CsvExporter(),
    new JsonExporter(),
    new MarkdownExporter(),
  ]);
}

describe("individual exporters", () => {
  it("CsvExporter joins cells with commas and rows with newlines", () => {
    expect(new CsvExporter().exportRows(ROWS)).toBe(
      "Name,Score\nNadia,95\nOmar,80",
    );
    expect(new CsvExporter().formatName()).toBe("csv");
  });

  it("JsonExporter encodes rows as JSON arrays", () => {
    expect(new JsonExporter().exportRows(ROWS)).toBe(JSON.stringify(ROWS));
  });

  it("MarkdownExporter renders header, separator, and body rows", () => {
    expect(new MarkdownExporter().exportRows(ROWS)).toBe(
      [
        "| Name | Score |",
        "| --- | --- |",
        "| Nadia | 95 |",
        "| Omar | 80 |",
      ].join("\n"),
    );
  });
});

describe("ExportService (closed core)", () => {
  it("exports by format name, case-insensitively", () => {
    const service = defaultService();

    expect(service.exportAs("CSV", ROWS)).toContain("Nadia,95");
    expect(service.exportAs("json", ROWS)).toBe(JSON.stringify(ROWS));
    expect(service.formats()).toEqual(["csv", "json", "markdown"]);
  });

  it("throws for unknown formats before exporting anything", () => {
    const service = defaultService();
    expect(() => service.exportAs("pdf", ROWS)).toThrowError(/No exporter/);
  });

  it("accepts a brand-new exporter kind with zero service edits", () => {
    const pipeExporter: TextExporter = {
      formatName: () => "pipes",
      exportRows: (rows) => rows.map((row) => row.join("|")).join("\n"),
    };
    const service = new ExportService([new CsvExporter(), pipeExporter]);

    expect(service.exportAs("pipes", ROWS)).toBe("Name|Score\nNadia|95\nOmar|80");
    expect(service.formats()).toEqual(["csv", "pipes"]);
  });

  it("rejects empty row sets before delegating to any exporter", () => {
    const calls: string[] = [];
    const recording: TextExporter = {
      formatName: () => "recording",
      exportRows: () => {
        calls.push("called");
        return "x";
      },
    };
    const service = new ExportService([recording]);

    expect(() => service.exportAs("recording", [])).toThrowError(/At least one row/);
    expect(calls).toEqual([]);
  });

  it("protects caller rows: exporter mutation of its argument cannot reach back", () => {
    const rows = ROWS.map((row) => [...row]);
    const mutating: TextExporter = {
      formatName: () => "mutating",
      exportRows: (input) => {
        (input as string[][]).push(["Injected", "0"]);
        return "done";
      },
    };
    const service = new ExportService([mutating]);

    service.exportAs("mutating", rows);

    expect(rows).toHaveLength(3);
    expect(rows[0]).toEqual(["Name", "Score"]);
  });

  it("rejects empty/null/duplicate exporter registrations", () => {
    expect(() => new ExportService([])).toThrowError(/At least one/);
    expect(
      () => new ExportService([null as unknown as TextExporter]),
    ).toThrowError(/must not be null/);
    expect(
      () => new ExportService([new CsvExporter(), new CsvExporter()]),
    ).toThrowError(/unique/);
  });
});
