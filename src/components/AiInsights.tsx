import { useState } from "react";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabase } from "@/integrations/supabase/client";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface FinancialData {
  totalIncome: number;
  totalExpenses: number;
  savingsRate: number;
  totalInvestments: number;
  totalLiabilities: number;
  netWorth: number;
  expenseRatio: number;
  portfolioReturn: number | null;
  allocation: { name: string; value: number }[];
  topExpenseCategories: { category: string; amount: number }[];
}

interface InsightsResult {
  healthScore: number;
  summary: string;
  insights: string[];
  recommendations: string[];
}

interface AiInsightsProps {
  financialData: FinancialData;
  currency: string;
  context?: "dashboard" | "cashflow" | "investments" | "bank_accounts" | "liabilities";
}

const ScoreRing = ({ score }: { score: number }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 70 ? "hsl(var(--primary))" : score >= 40 ? "hsl(var(--warning))" : "hsl(var(--destructive))";

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="100" height="100" className="-rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
        <circle cx="50" cy="50" r={radius} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          className="transition-all duration-1000 ease-out" />
      </svg>
      <span className="absolute text-2xl font-bold text-foreground">{score}</span>
    </div>
  );
};

export const AiInsights = ({ financialData, currency, context = "dashboard" }: AiInsightsProps) => {
  const [result, setResult] = useState<InsightsResult | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const accessToken = session?.access_token;
      if (!accessToken) {
        throw new Error("Please sign in again to generate insights");
      }

      const response = await fetch(`${SUPABASE_URL}/functions/v1/financial-insights`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ financialData, context, currency }),
      });

      const responseJson = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(responseJson?.error || "Failed to generate insights");
      }

      if (responseJson?.error) {
        throw new Error(responseJson.error);
      }

      setResult(responseJson as InsightsResult);
    } catch (e: any) {
      toast.error(e.message || "Failed to generate insights");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-xl p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold leading-tight">Read my numbers</h3>
          <p className="text-sm text-muted-foreground">Written by AI from your totals. Check it before you act on it.</p>
        </div>
        <Button size="sm" onClick={generate} disabled={loading} className="gap-2">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          {loading ? "Reading..." : result ? "Read again" : "Read my numbers"}
        </Button>
      </div>

      {!result && !loading && (
        <p className="text-sm text-muted-foreground">You'll get a health score, what stands out and what to do next.</p>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-10 gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Reading your numbers...</p>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-5">
          <div className="flex items-center gap-5">
            <ScoreRing score={result.healthScore} />
            <div className="flex-1 min-w-0">
              <p className="mb-1 text-sm font-semibold">Financial Health Score</p>
              <p className="text-sm text-foreground">{result.summary}</p>
            </div>
          </div>

          {result.insights.length > 0 && (
            <div>
              <p className="mb-2 font-display text-lg font-bold">
                What stands out
              </p>
              <ul className="space-y-2">
                {result.insights.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.recommendations.length > 0 && (
            <div>
              <p className="mb-2 font-display text-lg font-bold">
                What to do next
              </p>
              <ul className="space-y-2">
                {result.recommendations.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
