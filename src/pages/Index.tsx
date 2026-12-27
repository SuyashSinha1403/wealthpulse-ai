import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Tiffin } from "@/components/Tiffin";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { getHorizon, getProductPlan, monthlyRequired } from "@/lib/goalPlan";

// Sample goal shown on the home page. The maths is the same as in the goal planner.
const SAMPLE = { target: 300000, saved: 80000 };

const rupees = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;

const points = [
  {
    title: "Your situation comes first",
    body: "Age, income, expenses, savings, loans, dependents, how long you have and how much risk you can live with.",
  },
  {
    title: "Exact monthly amounts",
    body: "Money you can't afford to lose is kept apart from money that can grow, with a rupee figure against each.",
  },
  {
    title: "Everything you own, on one shelf",
    body: "Stocks, mutual funds, gold, crypto, FDs, EPF, PPF, bonds, ESOPs, bank balances and wallets.",
  },
];

const Index = () => {
  const { user, loading } = useAuth();
  const [months, setMonths] = useState(18);

  const { total, tiers } = useMemo(() => {
    const horizon = getHorizon(months);
    const monthly = monthlyRequired(SAMPLE.target, SAMPLE.saved, months, horizon.expectedReturn);
    return {
      total: monthly,
      tiers: getProductPlan(months, "balanced", horizon.safe).map((item, i) => ({
        key: String(i),
        label: item.name,
        detail: `${rupees((monthly * item.pct) / 100)} a month`,
        share: item.pct / 100,
      })),
    };
  }, [months]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="overflow-hidden bg-hero pt-safe text-hero-foreground">
        <header className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <BrandMark />
          <div className="flex items-center gap-4">
            <ThemeToggle className="hidden sm:inline-flex" />
            <Link to="/auth" className="py-2.5 font-semibold underline underline-offset-4">
              Sign in
            </Link>
          </div>
        </header>

        <section className="mx-auto grid max-w-[1200px] items-end gap-x-12 px-5 pb-6 pt-6 sm:px-6 lg:grid-cols-2 lg:pt-8">
          <div className="flex flex-col items-start gap-6 self-center lg:pb-10">
            <h1 className="text-[clamp(2.9rem,6vw,5rem)] font-extrabold leading-[0.98]">Know what to do with your money</h1>
            <p className="max-w-[28em] text-xl leading-snug [font-family:inherit]">
              Every rupee gets its own box. Some you can open any day, some you leave alone so it can grow.
            </p>
            <div className="w-full max-w-[29rem] rounded-2xl bg-background p-5 text-foreground sm:px-6">
              <label htmlFor="goal-months" className="flex items-baseline justify-between gap-3 font-semibold">
                <span>{rupees(SAMPLE.target)}, ready in</span>
                <span className="font-display text-2xl font-bold leading-none">{months} months</span>
              </label>
              <input
                id="goal-months"
                type="range"
                min={6}
                max={60}
                step={6}
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="my-1 h-11 w-full cursor-pointer accent-primary"
              />
              <div className="flex items-baseline justify-between gap-3 border-t-2 border-primary pt-3">
                <span className="font-semibold">Put away each month</span>
                <span className="font-display text-4xl font-extrabold leading-none">{rupees(total)}</span>
              </div>
            </div>
            <Button asChild size="lg" className="h-14 px-8 text-lg">
              <Link to="/auth">Make my plan</Link>
            </Button>
          </div>
          <div className="mt-6 lg:mt-0">
            <Tiffin tiers={tiers} toggle />
            <p className="text-sm">Sample figures, with ₹80,000 already saved</p>
          </div>
        </section>
      </div>

      <section className="mx-auto grid max-w-[1200px] gap-x-14 gap-y-8 px-5 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
        <h2 className="text-4xl font-bold leading-tight sm:text-5xl sm:leading-tight">What it asks, and what you get back</h2>
        <div className="space-y-7">
          {points.map((point) => (
            <div key={point.title}>
              <h3 className="text-2xl font-bold leading-tight">{point.title}</h3>
              <p className="mt-1 max-w-[34em]">{point.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-band text-band-foreground">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-5 py-14 sm:px-6">
          <h2 className="max-w-[14em] text-4xl font-bold leading-tight">Start with one goal and a rough idea of your income.</h2>
          <Button asChild size="lg" className="h-14 bg-band-button px-8 text-lg text-band-button-foreground hover:bg-band-button/90">
            <Link to="/auth">Make my plan</Link>
          </Button>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 pb-10 pt-7 sm:px-6">
        <p className="text-sm">WealthPulse helps you plan. It does not place trades or move money.</p>
        <ThemeToggle className="sm:hidden" />
      </footer>
    </div>
  );
};

export default Index;
