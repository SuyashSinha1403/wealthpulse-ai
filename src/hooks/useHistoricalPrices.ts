import { useState, useCallback } from "react";
import { callServerFunction } from "@/lib/serverFunctions";

export interface HistoricalPrice {
  date: string;
  close: number;
}

export function useHistoricalPrices() {
  const [history, setHistory] = useState<Record<string, HistoricalPrice[]>>({});
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async (tickers: string[], period1: number, period2: number) => {
    if (tickers.length === 0) return;
    setLoading(true);
    try {
      const res = await callServerFunction(`stock-price?tickers=${tickers.join(",")}&history=true&period1=${period1}&period2=${period2}&interval=1d`);
      const json = await res.json();
      if (json.data) {
        setHistory((prev) => ({ ...prev, ...json.data }));
      }
    } catch (e) {
      console.error("Failed to fetch historical prices:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  return { history, loading, fetchHistory };
}
