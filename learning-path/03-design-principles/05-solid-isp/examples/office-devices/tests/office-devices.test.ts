import { describe, expect, it } from "vitest";
import { BasicPrinter } from "../src/basic-printer";
import { AllInOnePrinter } from "../src/all-in-one-printer";
import { PrintingService } from "../src/printing-service";
import { ScanningService } from "../src/scanning-service";
import type { Printable } from "../src/printable";
import type { Scannable } from "../src/scannable";
import type { Faxable } from "../src/faxable";
import type { Copyable } from "../src/copyable";

describe("BasicPrinter (one honest role)", () => {
  it("prints validated documents", () => {
    expect(new BasicPrinter().print("Report")).toBe("PRINTED: Report");
    expect(() => new BasicPrinter().print("  ")).toThrowError(/must not be blank/);
  });

  it("is a complete Printable with no scanning/faxing pretense (compile-time shape)", () => {
    const printer: Printable = new BasicPrinter();
    expect(printer.print("Memo")).toBe("PRINTED: Memo");
    // Deliberately no scan/sendFax/copy members exist to call:
    expect("scan" in printer).toBe(false);
    expect("sendFax" in printer).toBe(false);
  });
});

describe("AllInOnePrinter (every role, honestly)", () => {
  it("serves each role through its own narrow reference", () => {
    const device = new AllInOnePrinter();
    const printable: Printable = device;
    const scannable: Scannable = device;
    const faxable: Faxable = device;
    const copyable: Copyable = device;

    expect(printable.print("Report")).toBe("PRINTED: Report");
    expect(scannable.scan("Contract")).toBe("SCANNED: Contract");
    expect(faxable.sendFax("+20100", "Invoice")).toBe("FAXED to +20100: Invoice");
    expect(copyable.copy("Flyer")).toBe("COPIED: Flyer");
  });

  it("validates each role's inputs", () => {
    const device = new AllInOnePrinter();

    expect(() => device.scan(" ")).toThrowError(/must not be blank/);
    expect(() => device.copy("")).toThrowError(/must not be blank/);
    expect(() => device.sendFax("not-a-number", "Doc")).toThrowError(/digits/);
    expect(() => device.sendFax("+20100", " ")).toThrowError(/must not be blank/);
  });
});

describe("role clients depend only on the role they use", () => {
  it("PrintingService works with a print-only device", () => {
    const service = new PrintingService(new BasicPrinter());
    expect(service.printDocument("Memo")).toBe("PRINTED: Memo");
  });

  it("ScanningService works with an all-in-one through Scannable only", () => {
    const service = new ScanningService(new AllInOnePrinter());
    expect(service.scanDocument("Contract")).toBe("SCANNED: Contract");
  });

  it("each service delegating exactly its role's method (recording fakes)", () => {
    const calls: string[] = [];
    const fakePrinter: Printable = {
      print: (doc) => {
        calls.push(`print:${doc}`);
        return "P";
      },
    };
    const fakeScanner: Scannable = {
      scan: (doc) => {
        calls.push(`scan:${doc}`);
        return "S";
      },
    };

    expect(new PrintingService(fakePrinter).printDocument("Memo")).toBe("P");
    expect(new ScanningService(fakeScanner).scanDocument("Form")).toBe("S");
    expect(calls).toEqual(["print:Memo", "scan:Form"]);
  });

  it("services validate documents before delegating", () => {
    const calls: string[] = [];
    const printing = new PrintingService({
      print: () => {
        calls.push("print");
        return "P";
      },
    });
    const scanning = new ScanningService({
      scan: () => {
        calls.push("scan");
        return "S";
      },
    });

    expect(() => printing.printDocument("  ")).toThrowError(/must not be blank/);
    expect(() => scanning.scanDocument("")).toThrowError(/must not be blank/);
    expect(calls).toEqual([]);
  });

  it("rejects null collaborators at construction", () => {
    expect(
      () => new PrintingService(null as unknown as Printable),
    ).toThrowError(/printer is required/);
    expect(
      () => new ScanningService(null as unknown as Scannable),
    ).toThrowError(/scanner is required/);
  });
});
