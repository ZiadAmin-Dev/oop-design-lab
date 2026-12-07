import { DocumentConverter } from "./document-converter";

/**
 * PDF -> TXT: strips the fake "%PDF-x.y" header line from our
 * in-memory sample content. Real PDF parsing is out of scope.
 */
export class PdfToTextConverter extends DocumentConverter {
  constructor() {
    super("PDF", "TXT");
  }

  protected override convertContent(content: string): string {
    const header = /^%PDF-\d(\.\d)?\s*/;

    if (!header.test(content)) {
      throw new Error("Invalid PDF content: missing %PDF header.");
    }

    return content.replace(header, "").trim();
  }
}
