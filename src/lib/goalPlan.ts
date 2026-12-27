export type Risk = "protect" | "balanced" | "growth";

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const getHorizon = (months: number) => {
  if (months <= 12) {
    return {
      label: "Short term",
      description: "Protect capital first. Avoid equity-heavy choices for money needed soon.",
      expectedReturn: 0.055,
      safe: 90,
      growth: 10,
    };
  }
  if (months <= 36) {
    return {
      label: "Intermediate term",
      description: "Blend stability with measured growth because the goal has some time.",
      expectedReturn: 0.075,
      safe: 70,
      growth: 30,
    };
  }
  return {
    label: "Medium term",
    description: "Allow more growth exposure, but keep the goal protected from sharp volatility.",
    expectedReturn: 0.095,
    safe: 55,
    growth: 45,
  };
};

export const monthlyRequired = (target: number, current: number, months: number, annualReturn: number) => {
  const remaining = Math.max(target - current, 0);
  if (remaining <= 0) return 0;
  const monthlyRate = annualReturn / 12;
  if (monthlyRate <= 0) return remaining / months;
  return (remaining * monthlyRate) / (Math.pow(1 + monthlyRate, months) - 1);
};

export const getProductPlan = (months: number, risk: Risk, safeAllocation: number) => {
  if (months <= 12) {
    return [
      { name: "Savings / sweep FD", role: "Instant-access money", pct: 45 },
      { name: "Recurring deposit or short FD", role: "Capital protection", pct: 35 },
      { name: "Liquid fund style bucket", role: "Low-volatility parking", pct: 20 },
    ];
  }

  if (months <= 36) {
    const growthPct = 100 - safeAllocation;
    return [
      { name: "FD / RD ladder", role: "Goal safety", pct: Math.round(safeAllocation * 0.45) },
      { name: "Liquid or ultra-short debt fund", role: "Low-volatility buffer", pct: Math.round(safeAllocation * 0.35) },
      { name: "Short-duration debt fund", role: "Measured yield", pct: safeAllocation - Math.round(safeAllocation * 0.45) - Math.round(safeAllocation * 0.35) },
      { name: "Conservative hybrid fund", role: "Controlled growth", pct: growthPct },
    ];
  }

  const equityPct = risk === "growth" ? Math.min(45, 100 - safeAllocation) : Math.min(30, 100 - safeAllocation);
  const goldPct = months >= 60 ? 10 : 5;
  const debtPct = Math.max(0, 100 - safeAllocation - equityPct - goldPct);
  return [
    { name: "FD / liquid emergency bucket", role: "Money you cannot risk", pct: Math.round(safeAllocation * 0.45) },
    { name: "Debt mutual fund / bonds", role: "Stable compounding", pct: Math.round(safeAllocation * 0.55) + debtPct },
    { name: "Nifty 50 / broad index fund", role: "Long-term growth", pct: equityPct },
    { name: "Gold ETF / sovereign gold bond", role: "Diversifier", pct: goldPct },
  ].filter((item) => item.pct > 0);
};
