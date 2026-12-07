import { describe, expect, it } from "vitest";
import {
  DocumentConverter,
  type SourceDocument,
} from "../src/document-converter";
import { PdfToTextConverter } from "../src/pdf-to-text-converter";
import { DocxToPdfConverter } from "../src/docx-to-pdf-converter";

/** Test-only converter: proves the template calls the subclass step. */
class UppercaseConverter extends DocumentConverter {
  constructor() {
    super("TXT", "UPPER");
  }

  protected override convertContent(content: string): string {
    return content.toUpperCase();
  }
}

const pdf: SourceDocument = { format: "PDF", content: "%PDF-1.7\nHello pages" };
const docx: SourceDocument = { format: "DOCX", content: "Quarterly report" };

describe("DocumentConverter template method", () => {
  it("runs validate, readMetadata, convertContent, writeOutput in order", () => {
    const result = new PdfToTextConverter().convert(pdf);

    expect(result.steps).toEqual([
      "validate",
      "readMetadata",
      "convertContent",
      "writeOutput",
    ]);
    expect(result.output).toBe("Hello pages");
    expect(result.metadata).toBe("PDF document, 20 chars");
  });

  it("lets subclasses override hooks while the skeleton stays fixed", () => {
    class ShoutingConverter extends DocumentConverter {
      constructor() {
        super("TXT", "SHOUT");
      }

      protected override convertContent(content: string): string {
        return content;
      }

      protected override writeOutput(converted: string): string {
        return `${converted}!`;
      }
    }

    const result = new ShoutingConverter().convert({
      format: "TXT",
      content: "hello",
    });

    expect(result.output).toBe("hello!");
    expect(result.steps).toEqual([
      "validate",
      "readMetadata",
      "convertContent",
      "writeOutput",
    ]);
  });
});

describe("polymorphic dispatch through the base type", () => {
  it("calls the subclass convertContent for each converter in a base-typed list", () => {
    const converters: DocumentConverter[] = [
      new PdfToTextConverter(),
      new DocxToPdfConverter(),
      new UppercaseConverter(),
    ];
    const documents: SourceDocument[] = [
      pdf,
      docx,
      { format: "TXT", content: "mixed Case" },
    ];

    const outputs = converters.map((converter, i) =>
      converter.convert(documents[i]!).output,
    );

    expect(outputs).toEqual([
      "Hello pages",
      "%PDF-1.7\nQuarterly report",
      "MIXED CASE",
    ]);
  });

  it("narrows a base reference safely with instanceof", () => {
    const converter: DocumentConverter = new PdfToTextConverter();

    if (converter instanceof PdfToTextConverter) {
      expect(converter.convert(pdf).output).toBe("Hello pages");
    } else {
      throw new Error("expected a PdfToTextConverter");
    }
    expect(converter.targetFormat).toBe("TXT");
  });
});

describe("DocumentConverter validation", () => {
  it("rejects a document whose format does not match the converter", () => {
    expect(() => new PdfToTextConverter().convert(docx)).toThrowError(
      /expects PDF input, got DOCX/,
    );
  });

  it("rejects blank content before converting", () => {
    expect(() =>
      new DocxToPdfConverter().convert({ format: "DOCX", content: "   " }),
    ).toThrowError(/must not be blank/);
  });

  it("lets the subclass step reject its own invalid payload", () => {
    expect(() =>
      new PdfToTextConverter().convert({
        format: "PDF",
        content: "no header here",
      }),
    ).toThrowError(/missing %PDF header/);
  });

  it("rejects a converter whose source and target formats are the same", () => {
    class SameConverter extends DocumentConverter {
      constructor() {
        super("PDF", "PDF");
      }

      protected override convertContent(content: string): string {
        return content;
      }
    }

    expect(() => new SameConverter()).toThrowError(/must differ/);
  });
});
