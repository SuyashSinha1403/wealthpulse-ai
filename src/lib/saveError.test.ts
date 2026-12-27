import { describe, expect, it } from "vitest";
import { saveErrorMessage } from "./saveError";

describe("saveErrorMessage", () => {
  it("never shows database wording for a missing column", () => {
    const text = saveErrorMessage({ code: "PGRST204", message: "Could not find the 'x' column of 'y' in the schema cache" });
    expect(text).toMatch(/nothing was changed/);
    expect(text).not.toMatch(/column|schema/);
  });
  it("passes on a rule written for people", () => {
    expect(saveErrorMessage({ code: "P0001", message: "Insufficient balance" })).toBe("Insufficient balance");
  });
  it("tells a lost connection apart from a refused value", () => {
    expect(saveErrorMessage({ message: "TypeError: Failed to fetch" })).toMatch(/connection/);
    expect(saveErrorMessage({ code: "23514", message: "violates check constraint" })).toMatch(/amounts and dates/);
  });
});
