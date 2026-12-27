import { describe, expect, it } from "vitest";
import { incomeByMonth, regularIncomeIn, totalIncomeIn } from "./income";
import { fetchAllRows } from "./fetchAllRows";

const now = new Date(2026, 11, 27);
const salary = (date: string, value: number) => ({ source_name: "Salary", base_currency_value: value, frequency: "Monthly", date_received: date });

describe("income", () => {
  it("counts one salary entry in every month since", () => {
    const rows = incomeByMonth([salary("2026-01-01", 90000)], now);
    expect(rows).toHaveLength(12);
    expect(rows.reduce((s, r) => s + r.amount, 0)).toBe(12 * 90000);
    expect(regularIncomeIn([salary("2026-01-01", 90000)], now, now)).toBe(90000);
  });
  it("does not add up a salary that was typed in every month", () => {
    const monthly = Array.from({ length: 12 }, (_, i) => salary(`2026-${String(i + 1).padStart(2, "0")}-01`, 200000));
    expect(regularIncomeIn(monthly, now, now)).toBe(200000);
    expect(incomeByMonth(monthly, now)).toHaveLength(12);
  });
  it("lets a raise take over from its month", () => {
    const entries = [salary("2026-01-31", 80000), salary("2026-04-30", 90000)];
    expect(totalIncomeIn(entries, new Date(2026, 1, 1), now)).toBe(80000);
    expect(totalIncomeIn(entries, new Date(2026, 3, 1), now)).toBe(90000);
    expect(totalIncomeIn(entries, new Date(2026, 11, 1), now)).toBe(90000);
  });
  it("adds two different incomes, and counts one-time money once in its month", () => {
    const entries = [
      salary("2026-01-01", 90000),
      { source_name: "Other", notes: "Tuition", base_currency_value: 3000, frequency: "Quarterly", date_received: "2026-10-05" },
      { source_name: "Other", notes: "Room rent", base_currency_value: 5000, frequency: "Monthly", date_received: "2026-11-05" },
      { source_name: "Other", base_currency_value: 60000, frequency: "One-time", date_received: "2026-12-10" },
    ];
    expect(regularIncomeIn(entries, now, now)).toBe(96000);
    expect(totalIncomeIn(entries, now, now)).toBe(156000);
    expect(totalIncomeIn(entries, new Date(2026, 9, 1), now)).toBe(91000);
  });
});

describe("fetchAllRows", () => {
  it("reads past the first page", async () => {
    const all = Array.from({ length: 2345 }, (_, i) => i);
    const calls: number[] = [];
    const { data } = await fetchAllRows<number>(async (from, to) => { calls.push(from); return { data: all.slice(from, to + 1), error: null }; });
    expect(data).toEqual(all);
    expect(calls).toEqual([0, 1000, 2000]);
  });
  it("stops and reports an error", async () => {
    const { error } = await fetchAllRows<number>(async () => ({ data: null, error: { message: "no" } }));
    expect(error?.message).toBe("no");
  });
});
