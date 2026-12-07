import type { ContentConverter } from "./document-pipeline";

/** PDF -> TXT content step: strips the fake "%PDF-x.y" header line. */
export class PdfToTextContentConverter implements ContentConverter {
  public convert(content: string): string {
    const header = /^%PDF-\d(\.\d)?\s*/;

    if (!header.test(content)) {
      throw new Error("Invalid PDF content: missing %PDF header.");
    }

    return content.replace(header, "").trim();
  }
}
