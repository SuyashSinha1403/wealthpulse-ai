const FROM_NAME: [RegExp, string][] = [
  [/flexi\s*cap/i, "Flexi Cap Fund"],
  [/large\s*(&|and)\s*mid/i, "Large & Mid Cap Fund"],
  [/multi\s*cap/i, "Multi Cap Fund"],
  [/index|nifty|sensex|nasdaq|s&p 500/i, "Index Funds"],
  [/mid\s*cap/i, "Mid Cap Fund"],
  [/small\s*cap/i, "Small Cap Fund"],
  [/large\s*cap|blue\s*chip/i, "Large Cap Fund"],
  [/elss|tax saver/i, "ELSS"],
  [/liquid/i, "Liquid Fund"],
];

/** A fund's type: from the fund data when it has arrived, otherwise from the fund's own name. */
export function fundCategory(fromFundData: string | null | undefined, fundName: string): string {
  const official = (fromFundData || "").replace(/^[^-]*scheme[^-]*-\s*/i, "").trim();
  if (official) return official;
  return FROM_NAME.find(([pattern]) => pattern.test(fundName))?.[1] ?? "Unclassified";
}
