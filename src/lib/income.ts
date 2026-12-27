export interface IncomeLike {
  source_name?: string | null;
  base_currency_value: number;
  frequency: string;
  date_received: string;
  notes?: string | null;
}

export interface IncomeInMonth<T> {
  entry: T;
  /** The day the money counts on. */
  date: Date;
  /** What this entry adds to its month, in the main currency. */
  amount: number;
}

/** What a repeating income comes to per month. One-time income has no monthly amount. */
export function toMonthlyEquivalent(amount: number, frequency: string): number {
  switch (frequency) {
    case "Quarterly":
      return amount / 3;
    case "Yearly":
      return amount / 12;
    case "One-time":
      return 0;
    default:
      return amount;
  }
}

/** "2026-12-01" as a local date, so it never slips into the month before. */
function parseDay(value: string): Date {
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();

/** Salary is one stream. Other sources are told apart by their note. */
function streamKey(e: IncomeLike): string {
  const source = (e.source_name || "").trim().toLowerCase();
  const note = source === "salary" ? "" : (e.notes || "").trim().toLowerCase();
  return `${source}|${note}|${e.frequency}`;
}

/**
 * Lays every income entry out month by month, up to this month.
 * - One-time income counts once, in full, in its own month.
 * - Repeating income counts every month from its date, until a later entry of the same
 *   income replaces it. So one salary entry covers the year, a raise takes over from its
 *   month, and a salary typed in month by month isn't added up twelve times over.
 */
export function incomeByMonth<T extends IncomeLike>(entries: T[], now = new Date()): IncomeInMonth<T>[] {
  const out: IncomeInMonth<T>[] = [];
  const streams = new Map<string, { entry: T; start: Date }[]>();

  for (const entry of entries) {
    const start = parseDay(entry.date_received);
    if (Number.isNaN(start.getTime())) continue;
    if (entry.frequency === "One-time") {
      out.push({ entry, date: start, amount: Number(entry.base_currency_value) || 0 });
      continue;
    }
    const key = streamKey(entry);
    streams.set(key, [...(streams.get(key) ?? []), { entry, start }]);
  }

  const thisMonth = monthIndex(now);
  for (const items of streams.values()) {
    const starts = [...new Set(items.map((i) => monthIndex(i.start)))].sort((a, b) => a - b);
    for (const { entry, start } of items) {
      const from = monthIndex(start);
      const next = starts.find((s) => s > from);
      const until = Math.min(thisMonth, next === undefined ? thisMonth : next - 1);
      const amount = toMonthlyEquivalent(Number(entry.base_currency_value) || 0, entry.frequency);
      for (let m = from; m <= until; m++) {
        const year = Math.floor(m / 12);
        const month = m % 12;
        const lastDay = new Date(year, month + 1, 0).getDate();
        let date = new Date(year, month, Math.min(start.getDate(), lastDay));
        if (date > now) date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        out.push({ entry, date, amount });
      }
    }
  }
  return out;
}

/** Regular income in a given month: repeating entries only, without one-time money. */
export function regularIncomeIn(entries: IncomeLike[], month: Date, now = new Date()): number {
  return incomeByMonth(entries, now)
    .filter((i) => i.entry.frequency !== "One-time" && monthIndex(i.date) === monthIndex(month))
    .reduce((s, i) => s + i.amount, 0);
}

/** All income received in a given month, one-time money included. */
export function totalIncomeIn(entries: IncomeLike[], month: Date, now = new Date()): number {
  return incomeByMonth(entries, now)
    .filter((i) => monthIndex(i.date) === monthIndex(month))
    .reduce((s, i) => s + i.amount, 0);
}
