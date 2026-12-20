import { describe, expect, it } from "vitest";
import { getCoverUrl } from "../cover";

describe("getCoverUrl", () => {
  it("builds an OpenLibrary URL from an ISBN-13 with hyphens", () => {
    // Arrange
    const isbn = "978-602-03-3295-6";

    // Act
    const result = getCoverUrl(isbn);

    // Assert
    expect(result).toBe(
      "https://covers.openlibrary.org/b/isbn/9786020332956-L.jpg?default=false",
    );
  });

  it("preserves trailing check digit X for ISBN-10", () => {
    // Arrange
    const isbn = "0-8044-2957-X";

    // Act
    const result = getCoverUrl(isbn);

    // Assert
    expect(result).toBe(
      "https://covers.openlibrary.org/b/isbn/080442957X-L.jpg?default=false",
    );
  });

  it("returns an empty string when ISBN is empty, null, or undefined", () => {
    // Arrange
    const emptyInputs = ["", null, undefined];

    // Act
    const results = emptyInputs.map((value) => getCoverUrl(value));

    // Assert
    expect(results).toEqual(["", "", ""]);
  });

  it("returns an empty string when input has no valid ISBN characters", () => {
    // Arrange
    const invalidIsbn = "---abc!@#";

    // Act
    const result = getCoverUrl(invalidIsbn);

    // Assert
    expect(result).toBe("");
  });
});
