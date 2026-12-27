import { describe, expect, it } from "vitest";
import { formatPct, yearlyReturn, type PurchaseRecord } from "./portfolioReturn";

const day = new Date("2026-12-27");
const buy = (investment_id: string, date: string, quantity: number, buy_price: number, fx: number | null = 1): PurchaseRecord => ({
  investment_id, quantity, buy_price, fx_rate_at_purchase: fx, transaction_date: date, transaction_type: "buy",
});

/** The example account: monthly fund purchases and a few shares, at the prices of those days. */
const DAYS = ["01-05", "02-05", "03-05", "04-06", "05-05", "06-05", "07-06", "08-05", "09-07", "10-05", "11-05", "12-07"];
const sip = (id: string, amount: number, navs: number[], days = DAYS) =>
  navs.map((nav, i) => buy(id, `2026-${days[i]}`, Number((amount / nav).toFixed(3)), nav));
const purchases = [
  ...sip("flexi", 7000, [95.3229, 93.5631, 91.5897, 87.4905, 91.157, 89.1488, 91.4093, 92.8329, 90.3473, 88.762, 92.7055, 96.8562]),
  ...sip("nifty", 4000, [183.3876, 179.2369, 173.1538, 160.5573, 168.0127, 163.6713, 171.6185, 173.3618, 167.4764, 158.829, 172.8217, 182.6111]),
  ...sip("mid", 4000, [226.936, 215.548, 218.508, 236.831, 219.3, 232.817], ["02-10", "04-10", "06-10", "08-10", "10-12", "12-10"]),
  buy("hdfc", "2026-03-20", 10, 780.45), buy("hdfc", "2026-09-18", 8, 731),
  buy("itc", "2026-06-12", 40, 285.1), buy("infy", "2026-07-10", 8, 1068),
  buy("aapl", "2026-05-14", 0.5, 298.21, 95.75256), buy("aapl", "2026-08-20", 0.3, 311.3, 95.75512),
  buy("msft", "2026-08-21", 0.4, 483.24, 95.70335),
];
const tracked = [
  { id: "flexi", value: 87619 }, { id: "nifty", value: 50021 }, { id: "mid", value: 24651 },
  { id: "hdfc", value: 15476 }, { id: "itc", value: 11860 }, { id: "infy", value: 8668 },
  { id: "aapl", value: 25694 }, { id: "msft", value: 17342 },
];
const untracked = [
  { id: "epf", value: 73941 }, { id: "ppf", value: 46420 }, { id: "fd", value: 62614 }, { id: "gold", value: 9253 },
];

describe("yearlyReturn", () => {
  it("gives about 8.8% for the example account", () => {
    expect(yearlyReturn(purchases, [...tracked, ...untracked], day)).toBeCloseTo(8.8, 0);
  });
  it("is the same with or without EPF, PPF and deposits", () => {
    expect(yearlyReturn(purchases, [...tracked, ...untracked], day)).toBe(yearlyReturn(purchases, tracked, day));
  });
  it("ignores the cost of a holding that is no longer there", () => {
    expect(yearlyReturn([...purchases, buy("gone", "2026-02-01", 1, 90000)], tracked, day)).toBe(yearlyReturn(purchases, tracked, day));
  });
  it("uses today's rate, never one to one, when a dollar purchase has no saved rate", () => {
    const pct = yearlyReturn([buy("aapl", "2025-12-27", 1, 100, null)], [{ id: "aapl", value: 110 * 93, fxRate: 93 }], day);
    expect(pct).toBeCloseTo(10, 1);
    expect(yearlyReturn([buy("aapl", "2025-12-27", 1, 100, null)], [{ id: "aapl", value: 110 * 93 }], day)).toBeNull();
  });
  it("has nothing to say without purchase records", () => {
    expect(yearlyReturn([], untracked, day)).toBeNull();
    expect(formatPct(null)).toBe("N/A");
    expect(formatPct(-3.21)).toBe("-3.2%");
  });
});
