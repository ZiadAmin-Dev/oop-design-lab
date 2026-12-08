import { describe, expect, it } from "vitest";
import { StaticRowsDataSource, type DataSource } from "../src/data-source";
import { PlainTextReportFormatter, type ReportFormatter } from "../src/report-formatter";
import { LogReportSender, type ReportSender } from "../src/report-sender";
import { ReportService } from "../src/report-service";

const ROWS = [
  ["Name", "Score"],
  ["Nadia", "95"],
  ["Omar", "80"],
];

function defaultService(): { service: ReportService; sender: LogReportSender } {
  const sender = new LogReportSender();
  const service = new ReportService(
    new StaticRowsDataSource(ROWS),
    new PlainTextReportFormatter(),
    sender,
  );
  return { service, sender };
}

describe("StaticRowsDataSource", () => {
  it("returns copies: mutating results or the input cannot corrupt its rows", () => {
    const input = [["A", "1"]];
    const source = new StaticRowsDataSource(input);
    input[0]![0] = "CHANGED";

    const fetched = source.fetchRows() as string[][];
    fetched[0]![0] = "HACKED";

    expect(source.fetchRows()).toEqual([["A", "1"]]);
  });

  it("rejects null rows at construction", () => {
    expect(
      () => new StaticRowsDataSource(null as unknown as string[][]),
    ).toThrowError(/Rows are required/);
  });
});

describe("ReportService end-to-end", () => {
  it("fetches, formats, sends once, and returns the sent report", () => {
    const { service, sender } = defaultService();

    const report = service.generateAndSend("Class Scores");

    expect(report).toBe("Class Scores\nName,Score\nNadia,95\nOmar,80");
    expect(sender.sentReports).toEqual([report]);
  });

  it("delegates in order fetch -> format -> send, with exact arguments", () => {
    const calls: string[] = [];
    const source: DataSource = {
      fetchRows: () => {
        calls.push("fetchRows");
        return ROWS;
      },
    };
    const formatter: ReportFormatter = {
      format: (title, rows) => {
        calls.push(`format:${title}:${rows.length}rows`);
        return "REPORT";
      },
    };
    const sender: ReportSender = {
      send: (report) => {
        calls.push(`send:${report}`);
      },
    };
    const service = new ReportService(source, formatter, sender);

    expect(service.generateAndSend("Scores")).toBe("REPORT");
    expect(calls).toEqual(["fetchRows", "format:Scores:3rows", "send:REPORT"]);
  });

  it("rejects a blank title before asking ANY collaborator", () => {
    const calls: string[] = [];
    const service = new ReportService(
      {
        fetchRows: () => {
          calls.push("fetch");
          return ROWS;
        },
      },
      {
        format: () => {
          calls.push("format");
          return "x";
        },
      },
      {
        send: () => {
          calls.push("send");
        },
      },
    );

    expect(() => service.generateAndSend("   ")).toThrowError(/must not be blank/);
    expect(calls).toEqual([]);
  });

  it("stops at a throwing formatter: sender is never asked", () => {
    const sent: string[] = [];
    const service = new ReportService(
      new StaticRowsDataSource(ROWS),
      {
        format: () => {
          throw new Error("format blew up");
        },
      },
      { send: (report) => sent.push(report) },
    );

    expect(() => service.generateAndSend("Scores")).toThrowError(/format blew up/);
    expect(sent).toEqual([]);
  });

  it("accepts wholly different implementations with zero service changes", () => {
    // A "file-like" source + a shouting formatter + a silent-pattern sender,
    // none of which ReportService has ever seen:
    const fileLike: DataSource = { fetchRows: () => [["only", "row"]] };
    const shouting: ReportFormatter = {
      format: (title, rows) => `${title}!! rows=${rows.length}`,
    };
    const sent: string[] = [];
    const service = new ReportService(fileLike, shouting, {
      send: (report) => sent.push(report),
    });

    expect(service.generateAndSend("News")).toBe("News!! rows=1");
    expect(sent).toEqual(["News!! rows=1"]);
  });

  it("rejects missing collaborators at construction", () => {
    const formatter = new PlainTextReportFormatter();
    const sender = new LogReportSender();

    expect(
      () =>
        new ReportService(
          null as unknown as DataSource,
          formatter,
          sender,
        ),
    ).toThrowError(/data source is required/);
    expect(
      () =>
        new ReportService(
          new StaticRowsDataSource(ROWS),
          null as unknown as ReportFormatter,
          sender,
        ),
    ).toThrowError(/formatter is required/);
    expect(
      () =>
        new ReportService(
          new StaticRowsDataSource(ROWS),
          formatter,
          null as unknown as ReportSender,
        ),
    ).toThrowError(/sender is required/);
  });
});

describe("LogReportSender", () => {
  it("records reports and hands out copies", () => {
    const sender = new LogReportSender();
    sender.send("r1");

    (sender.sentReports as string[]).push("forged");

    expect(sender.sentReports).toEqual(["r1"]);
  });
});
