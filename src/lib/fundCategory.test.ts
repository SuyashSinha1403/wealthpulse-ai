import { expect, it } from "vitest";
import { fundCategory } from "./fundCategory";

it("shortens the official type", () => {
  expect(fundCategory("Equity Scheme - Flexi Cap Fund", "x")).toBe("Flexi Cap Fund");
  expect(fundCategory("Other Scheme - Index Funds", "x")).toBe("Index Funds");
});
it("reads the fund's name when the fund data hasn't arrived", () => {
  expect(fundCategory("", "Parag Parikh Flexi Cap Fund - Direct Plan - Growth")).toBe("Flexi Cap Fund");
  expect(fundCategory(undefined, "UTI Nifty 50 Index Fund - Direct Plan - Growth")).toBe("Index Funds");
  expect(fundCategory(null, "HDFC Mid Cap Fund - Direct Plan - Growth")).toBe("Mid Cap Fund");
  expect(fundCategory(null, "149219")).toBe("Unclassified");
});
