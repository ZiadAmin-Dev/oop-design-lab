import { describe, expect, it } from "vitest";
import {
  DocumentPipeline,
  type ContentConverter,
  type DocumentValidator,
  type MetadataReader,
  type OutputWriter,
  type SourceDocument,
} from "../src/document-pipeline";
import {
  FormatContentValidator,
  IdentityOutputWriter,
  SimpleMetadataReader,
} from "../src/default-steps";
import { PdfToTextContentConverter } from "../src/pdf-to-text-content-converter";
import { DocxToPdfContentConverter } from "../src/docx-to-pdf-content-converter";

function pdfPipeline(): DocumentPipeline {
  return new DocumentPipeline(
    new FormatContentValidator("PDF"),
    new SimpleMetadataReader(),
    new PdfToTextContentConverter(),
    new IdentityOutputWriter(),
  );
}

const pdf: SourceDocument = { format: "PDF", content: "%PDF-1.7\nHello pages" };

describe("DocumentPipeline delegation", () => {
  it("delegates validate, readMetadata, convertContent, writeOutput in order", () => {
    const result = pdfPipeline().convert(pdf);

    expect(result.steps).toEqual([
      "validate",
      "readMetadata",
      "convertContent",
      "writeOutput",
    ]);
    expect(result.output).toBe("Hello pages");
    expect(result.metadata).toBe("PDF document, 20 chars");
  });

  it("delegates the conversion to the supplied collaborator exactly once", () => {
    const seen: string[] = [];
    const recording: ContentConverter = {
      convert(content: string): string {
        seen.push(content);
        return content.toUpperCase();
      },
    };
    const pipeline = new DocumentPipeline(
      { validate: () => undefined },
      { readMetadata: () => "meta" },
      recording,
      { writeOutput: (converted: string) => converted },
    );

    const result = pipeline.convert({ format: "ANY", content: "abc" });

    expect(seen).toEqual(["abc"]);
    expect(result.output).toBe("ABC");
  });

  it("runs collaborators in order: validate, metadata, convert, write", () => {
    const log: string[] = [];
    const validator: DocumentValidator = {
      validate: () => log.push("validate"),
    };
    const reader: MetadataReader = {
      readMetadata: () => {
        log.push("readMetadata");
        return "meta";
      },
    };
    const converter: ContentConverter = {
      convert: () => {
        log.push("convertContent");
        return "out";
      },
    };
    const writer: OutputWriter = {
      writeOutput: (converted: string) => {
        log.push("writeOutput");
        return converted;
      },
    };
    const pipeline = new DocumentPipeline(validator, reader, converter, writer);

    pipeline.convert({ format: "X", content: "c" });

    expect(log).toEqual(["validate", "readMetadata", "convertContent", "writeOutput"]);
  });

  it("stops delegating when the validator throws: later steps never run", () => {
    const calls: string[] = [];
    const pipeline = new DocumentPipeline(
      new FormatContentValidator("PDF"),
      {
        readMetadata: () => {
          calls.push("readMetadata");
          return "meta";
        },
      },
      {
        convert: (content: string) => {
          calls.push("convertContent");
          return content;
        },
      },
      {
        writeOutput: (converted: string) => {
          calls.push("writeOutput");
          return converted;
        },
      },
    );

    expect(() =>
      pipeline.convert({ format: "DOCX", content: "report" }),
    ).toThrowError(/expects PDF input/);
    expect(calls).toEqual([]);
  });
});

describe("independent variation by swapping collaborators", () => {
  it("swaps only the content converter to change formats", () => {
    const docxPipeline = new DocumentPipeline(
      new FormatContentValidator("DOCX"),
      new SimpleMetadataReader(),
      new DocxToPdfContentConverter(),
      new IdentityOutputWriter(),
    );

    const result = docxPipeline.convert({
      format: "DOCX",
      content: "Quarterly report",
    });

    expect(result.output).toBe("%PDF-1.7\nQuarterly report");
  });

  it("mixes any validator, converter, and writer — combinations a hierarchy cannot express cleanly", () => {
    const lenientValidator: DocumentValidator = { validate: () => undefined };
    const shoutWriter: OutputWriter = {
      writeOutput: (converted: string) => `${converted}!`,
    };
    const pipeline = new DocumentPipeline(
      lenientValidator,
      new SimpleMetadataReader(),
      { convert: (content: string) => content.toUpperCase() },
      shoutWriter,
    );

    const result = pipeline.convert({ format: "TXT", content: "hello" });

    expect(result.output).toBe("HELLO!");
    expect(result.metadata).toBe("TXT document, 5 chars");
  });

  it("shares the same collaborator instance between two pipelines", () => {
    const sharedConverter = new PdfToTextContentConverter();
    const make = () =>
      new DocumentPipeline(
        new FormatContentValidator("PDF"),
        new SimpleMetadataReader(),
        sharedConverter,
        new IdentityOutputWriter(),
      );

    expect(make().convert(pdf).output).toBe("Hello pages");
    expect(make().convert(pdf).output).toBe("Hello pages");
  });
});

describe("DocumentPipeline construction", () => {
  it("rejects missing collaborators at run time", () => {
    const validator = new FormatContentValidator("PDF");
    const reader = new SimpleMetadataReader();
    const converter = new PdfToTextContentConverter();
    const writer = new IdentityOutputWriter();

    expect(
      () =>
        new DocumentPipeline(
          null as unknown as DocumentValidator,
          reader,
          converter,
          writer,
        ),
    ).toThrowError(/validator is required/);

    expect(
      () =>
        new DocumentPipeline(
          validator,
          reader,
          converter,
          null as unknown as OutputWriter,
        ),
    ).toThrowError(/output writer is required/);
  });

  it("lets the content step reject its own invalid payload", () => {
    expect(() =>
      pdfPipeline().convert({ format: "PDF", content: "no header" }),
    ).toThrowError(/missing %PDF header/);
  });
});
