import { DocumentConverter } from "./document-converter";

/**
 * DOCX -> PDF: wraps sample content in a fake "%PDF-1.7" header.
 * Real rendering is out of scope for this design lesson.
 */
export class DocxToPdfConverter extends DocumentConverter {
  constructor() {
    super("DOCX", "PDF");
  }

  protected override convertContent(content: string): string {
    return `%PDF-1.7\n${content.trim()}`;
  }
}
