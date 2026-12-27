import { calculateXirr } from "./xirr";

export interface PurchaseRecord {
  investment_id: string | null;
  quantity: number;
  buy_price: number;
  currency?: string | null;
  fx_rate_at_purchase: number | null;
  transaction_date: string;
  transaction_type: string | null;
}

export interface HoldingValue {
  id: string;
  /** Today's value in the person's main currency. */
  value: number;
  /** Today's rate to the main currency, used only where a purchase has no saved rate. */
  fxRate?: number | null;
}

/**
 * Yearly return (XIRR) in the person's main currency, the same number on every page.
 * Only holdings with purchase records count, on both sides: EPF, PPF or a deposit has a value but
 * no dated cost, and counting its value alone once turned an 8.8% return into 220%.
 */
export function yearlyReturn(purchases: PurchaseRecord[], holdings: HoldingValue[], today = new Date()): number | null {
  const byId = new Map(holdings.map((h) => [h.id, h]));
  const flows: { date: Date; amount: number }[] = [];
  const counted = new Set<string>();
  const unpriced = new Set<string>();
  const usable: { id: string; date: Date; amount: number }[] = [];

  for (const p of purchases) {
    const holding = p.investment_id ? byId.get(p.investment_id) : undefined;
    if (!holding) continue;
    const rate = Number(p.fx_rate_at_purchase) || Number(holding.fxRate) || 0;
    const cost = Number(p.quantity) * Number(p.buy_price) * rate;
    if (!Number.isFinite(cost) || cost <= 0) {
      unpriced.add(holding.id); // a cost we can't state: leave the whole holding out
      continue;
    }
    const sold = String(p.transaction_type || "buy").toLowerCase().includes("sell");
    usable.push({ id: holding.id, date: new Date(p.transaction_date), amount: sold ? cost : -cost });
  }

  for (const u of usable) {
    if (unpriced.has(u.id)) continue;
    counted.add(u.id);
    flows.push({ date: u.date, amount: u.amount });
  }
  const value = holdings.reduce((sum, h) => (counted.has(h.id) ? sum + (Number(h.value) || 0) : sum), 0);
  if (value <= 0) return null;
  flows.push({ date: today, amount: value });
  return calculateXirr(flows);
}

/** "+8.8%", "-3.2%", or "N/A". */
export function formatPct(pct: number | null, digits = 1): string {
  return pct === null || !Number.isFinite(pct) ? "N/A" : `${pct > 0 ? "+" : ""}${pct.toFixed(digits)}%`;
}
