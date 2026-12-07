/** A document handed to a converter. An interface: shape only. */
export interface SourceDocument {
  readonly format: string;
  readonly content: string;
}

/** What a conversion produced, including the steps the template ran. */
export interface ConversionResult {
  readonly output: string;
  readonly metadata: string;
  readonly steps: readonly string[];
}

/**
 * Abstract base class for converters.
 *
 * The shared workflow skeleton lives here in the template method
 * `convert`: validate -> readMetadata -> convertContent -> writeOutput.
 * Subclasses supply only the varying step, `convertContent`, by
 * overriding it. An abstract class is used (not only an interface)
 * because subclasses genuinely share state (formats) and this fixed
 * workflow.
 */
export abstract class DocumentConverter {
  public readonly sourceFormat: string;
  public readonly targetFormat: string;

  protected constructor(sourceFormat: string, targetFormat: string) {
    if (sourceFormat.trim().length === 0 || targetFormat.trim().length === 0) {
      throw new Error("Source and target formats must not be blank.");
    }

    if (sourceFormat === targetFormat) {
      throw new Error("Source and target formats must differ.");
    }

    this.sourceFormat = sourceFormat;
    this.targetFormat = targetFormat;
  }

  /**
   * Template method: the fixed skeleton every conversion follows.
   * Subclasses customize individual steps by overriding them;
   * the order and the validation cannot be skipped.
   */
  public convert(document: SourceDocument): ConversionResult {
    const steps: string[] = [];

    steps.push("validate");
    this.validate(document);

    steps.push("readMetadata");
    const metadata = this.readMetadata(document);

    steps.push("convertContent");
    const converted = this.convertContent(document.content);

    steps.push("writeOutput");
    const output = this.writeOutput(converted);

    return { output, metadata, steps: [...steps] };
  }

  protected validate(document: SourceDocument): void {
    if (document.format !== this.sourceFormat) {
      throw new Error(
        `This converter expects ${this.sourceFormat} input, got ${document.format}.`,
      );
    }

    if (document.content.trim().length === 0) {
      throw new Error("Document content must not be blank.");
    }
  }

  protected readMetadata(document: SourceDocument): string {
    return `${document.format} document, ${document.content.length} chars`;
  }

  /** The varying step. Each subclass must implement it. */
  protected abstract convertContent(content: string): string;

  protected writeOutput(converted: string): string {
    return converted;
  }
}
