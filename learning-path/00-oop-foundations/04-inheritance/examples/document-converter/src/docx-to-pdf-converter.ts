import { DocumentConverter } from "./document-converter";

/**
 * DOCX -> PDF: wraps sample content in a fake "%PDF-1.7" header.
 * Real rendering is out of scope for this design lesson.
 */
export class DocxToPdfConverter extends DocumentConverter {
  constructor() {
    super("DOCX", "PDF");
  }

  //this method is overriding the abstract method convertContent from the parent class DocumentConverter.
  //  It takes the content of the document as a string and returns a new string that represents the converted content in PDF format.
  //  In this case, it simply prepends a fake "%PDF-1.7" header to the trimmed content, simulating a PDF conversion without actually performing any real rendering or formatting.
  
  protected override convertContent(content: string): string {
    return `%PDF-1.7\n${content.trim()}`;
  }
}
