import type { ContentConverter } from "./document-pipeline";

/** DOCX -> PDF content step: wraps content in a fake "%PDF-1.7" header. */
export class DocxToPdfContentConverter implements ContentConverter {
  public convert(content: string): string {
    return `%PDF-1.7\n${content.trim()}`;
  }
}
