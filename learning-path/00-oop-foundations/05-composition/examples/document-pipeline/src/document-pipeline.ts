/** A document handed to the pipeline. */
export interface SourceDocument {
  readonly format: string; //e.g., "markdown", "html", "docx"
  readonly content: string; // The raw content to be converted.
}

/** What a pipeline run produced, including the steps it delegated. */
export interface ConversionResult {
  readonly output: string; // The final output form, e.g., HTML, PDF, etc.
  readonly metadata: string; // Any metadata extracted from the document, e.g., title, author, etc.
  readonly steps: readonly string[]; // The names of the steps that were executed, in order.
}

/** Step contract: check a document before anything else happens. */
export interface DocumentValidator {
  validate(document: SourceDocument): void;
}

/** Step contract: describe a document without converting it. */
export interface MetadataReader {
  readMetadata(document: SourceDocument): string;
}

/** Step contract: the varying conversion itself. */
export interface ContentConverter {
  convert(content: string): string;
}

/** Step contract: produce the final output form. */
export interface OutputWriter {
  writeOutput(converted: string): string;
}

/**
 * A document pipeline built by COMPOSITION.
 *
 * The pipeline owns no conversion logic itself. It HAS-A validator, a
 * metadata reader, a content converter, and an output writer — supplied
 * from outside (constructor injection) — and DELEGATES each step to
 * them in order. Steps can be swapped independently: any validator can
 * combine with any converter and any writer.
 */
export class DocumentPipeline {
  #validator: DocumentValidator;
  #metadataReader: MetadataReader;
  #contentConverter: ContentConverter;
  #outputWriter: OutputWriter;

  constructor(
    validator: DocumentValidator,
    metadataReader: MetadataReader,
    contentConverter: ContentConverter,
    outputWriter: OutputWriter,
  ) {
    // Runtime guards for JavaScript callers who bypass the types.
    if (validator == null) throw new Error("A validator is required.");
    if (metadataReader == null) throw new Error("A metadata reader is required.");
    if (contentConverter == null) throw new Error("A content converter is required.");
    if (outputWriter == null) throw new Error("An output writer is required.");

    this.#validator = validator;
    this.#metadataReader = metadataReader;
    this.#contentConverter = contentConverter;
    this.#outputWriter = outputWriter;
  }

  /**
   * Runs the fixed sequence by delegating each step to its collaborator.
   * If a step throws, later steps are never called.
   */
  public convert(document: SourceDocument): ConversionResult {
    const steps: string[] = [];

    steps.push("validate");
    this.#validator.validate(document);

    steps.push("readMetadata");
    const metadata = this.#metadataReader.readMetadata(document);

    steps.push("convertContent");
    const converted = this.#contentConverter.convert(document.content);

    steps.push("writeOutput");
    const output = this.#outputWriter.writeOutput(converted);

    return { output, metadata, steps: [...steps] };
  }
}
