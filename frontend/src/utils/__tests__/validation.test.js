import { describe, expect, it } from "vitest";
import { validateNoteInput } from "../validation";

describe("validateNoteInput", () => {
  it("trims content and parses a valid page number", () => {
    // Arrange
    const input = { content: "  Ringkasan bab 1  ", pageNumber: "45" };

    // Act
    const result = validateNoteInput(input);

    // Assert
    expect(result).toEqual({
      valid: true,
      data: { content: "Ringkasan bab 1", pageNumber: 45 },
    });
  });

  it("allows an optional empty page number and returns null for it", () => {
    // Arrange
    const input = { content: "Kutipan penting", pageNumber: "" };

    // Act
    const result = validateNoteInput(input);

    // Assert
    expect(result).toEqual({
      valid: true,
      data: { content: "Kutipan penting", pageNumber: null },
    });
  });

  it("rejects empty or whitespace-only content", () => {
    // Arrange
    const input = { content: "   ", pageNumber: "10" };

    // Act
    const result = validateNoteInput(input);

    // Assert
    expect(result).toEqual({
      valid: false,
      error: "Isi catatan tidak boleh kosong.",
    });
  });

  it("rejects non-numeric or zero page numbers", () => {
    // Arrange
    const nonNumeric = { content: "Catatan valid", pageNumber: "abc" };
    const zeroPage = { content: "Catatan valid", pageNumber: "0" };

    // Act
    const resNonNumeric = validateNoteInput(nonNumeric);
    const resZero = validateNoteInput(zeroPage);

    // Assert
    expect(resNonNumeric).toEqual({
      valid: false,
      error: "Nomor halaman harus berupa angka.",
    });
    expect(resZero).toEqual({
      valid: false,
      error: "Nomor halaman harus antara 1 dan 100000.",
    });
  });
});
