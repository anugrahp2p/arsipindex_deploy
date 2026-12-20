import { describe, expect, it } from "vitest";
import { formatShortDate } from "../format";

describe("formatShortDate", () => {
  it("formats a valid ISO date into Indonesian short format", () => {
    // Arrange
    const iso = "2026-12-21T08:00:00.000Z";

    // Act
    const result = formatShortDate(iso);

    // Assert
    expect(result).toContain("21");
    expect(result).toContain("Des");
    expect(result).toContain("2026");
  });

  it("returns an empty string for empty, null, or undefined values", () => {
    // Arrange
    const emptyInputs = ["", null, undefined];

    // Act
    const results = emptyInputs.map((value) => formatShortDate(value));

    // Assert
    expect(results).toEqual(["", "", ""]);
  });

  it("returns an empty string for an invalid date string without throwing", () => {
    // Arrange
    const invalidDate = "bukan-tanggal-valid";

    // Act
    const result = formatShortDate(invalidDate);

    // Assert
    expect(result).toBe("");
  });
});
