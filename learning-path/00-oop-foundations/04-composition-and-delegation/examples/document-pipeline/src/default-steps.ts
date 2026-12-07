import type {
  DocumentValidator,
  MetadataReader,
  OutputWriter,
  SourceDocument,
} from "./document-pipeline";

/** Default validator: format must match, content must be non-blank. */
export class FormatContentValidator implements DocumentValidator {
  public readonly expectedFormat: string;

  constructor(expectedFormat: string) {
    if (expectedFormat.trim().length === 0) {
      throw new Error("Expected format must not be blank.");
    }
    this.expectedFormat = expectedFormat;
  }

  public validate(document: SourceDocument): void {
    if (document.format !== this.expectedFormat) {
      throw new Error(
        `This pipeline expects ${this.expectedFormat} input, got ${document.format}.`,
      );
    }

    if (document.content.trim().length === 0) {
      throw new Error("Document content must not be blank.");
    }
  }
}

/** Default metadata reader: format plus content length. */
export class SimpleMetadataReader implements MetadataReader {
  public readMetadata(document: SourceDocument): string {
    return `${document.format} document, ${document.content.length} chars`;
  }
}

/** Default writer: output is the converted content, unchanged. */
export class IdentityOutputWriter implements OutputWriter {
  public writeOutput(converted: string): string {
    return converted;
  }
}
