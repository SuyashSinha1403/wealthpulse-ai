import { useMemo, useState } from "react";
import { CheckCircle2, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tiffin } from "@/components/Tiffin";
import { clamp, getHorizon, getProductPlan, monthlyRequired, type Risk } from "@/lib/goalPlan";

type Persona = "student" | "first_salary" | "salaried" | "freelancer" | "family";
type Stability = "stable" | "variable" | "uncertain";

const personaLabels: Record<Persona, string> = {
  student: "Student",
  first_salary: "First salary",
  salaried: "Salaried professional",
  freelancer: "Freelancer",
  family: "Family contributor",
};

const riskLabels: Record<Risk, string> = {
  protect: "I cannot lose this money",
  balanced: "I can handle small ups and downs",
  growth: "I want growth and can wait",
};

const formatMoney = (value: number) =>
  `₹${Math.round(value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const GoalPlanner = () => {
  const [persona, setPersona] = useState<Persona>("salaried");
  const [age, setAge] = useState(24);
  const [salary, setSalary] = useState(75000);
  const [expenses, setExpenses] = useState(45000);
  const [savings, setSavings] = useState(80000);
  const [liabilities, setLiabilities] = useState(50000);
  const [dependents, setDependents] = useState(0);
  const [stability, setStability] = useState<Stability>("stable");
  const [risk, setRisk] = useState<Risk>("balanced");
  const [goalName, setGoalName] = useState("Emergency fund + first investment plan");
  const [goalAmount, setGoalAmount] = useState(300000);
  const [timeline, setTimeline] = useState(18);
  const [notes, setNotes] = useState("I want a plan that feels safe and does not disturb monthly expenses.");
  const [incomeShock, setIncomeShock] = useState(0);
  const [expenseShock, setExpenseShock] = useState(0);
  const [answerGenerated, setAnswerGenerated] = useState(false);

  const plan = useMemo(() => {
    const horizon = getHorizon(timeline);
    const emergencyNeed = expenses * (dependents > 0 ? 6 : 4);
    const monthlySurplus = Math.max(salary - expenses, 0);
    const adjustedSalary = salary * (1 - incomeShock / 100);
    const adjustedExpenses = expenses * (1 + expenseShock / 100);
    const adjustedSurplus = Math.max(adjustedSalary - adjustedExpenses, 0);
    const baseSafe = horizon.safe + (risk === "protect" ? 8 : risk === "growth" ? -10 : 0);
    const safeAllocation = clamp(baseSafe + (stability === "uncertain" ? 8 : stability === "variable" ? 4 : 0), 45, 95);
    const growthAllocation = 100 - safeAllocation;
    const expectedReturn = horizon.expectedReturn + (risk === "growth" ? 0.012 : risk === "protect" ? -0.008 : 0);
    const requiredMonthly = monthlyRequired(goalAmount, savings, timeline, expectedReturn);
    const affordability = monthlySurplus <= 0 ? 0 : requiredMonthly / monthlySurplus;
    const adjustedRequiredShare = adjustedSurplus <= 0 ? 999 : requiredMonthly / adjustedSurplus;
    const healthScore = clamp(
      Math.round(
        82 -
          affordability * 18 -
          (savings < emergencyNeed ? 10 : 0) -
          (liabilities > salary * 2 ? 8 : 0) -
          dependents * 2 -
          (stability === "uncertain" ? 8 : stability === "variable" ? 4 : 0),
      ),
      35,
      94,
    );
    const monthlySafe = requiredMonthly * (safeAllocation / 100);
    const monthlyGrowth = requiredMonthly - monthlySafe;
    const status =
      requiredMonthly === 0
        ? "Already funded"
        : affordability <= 0.45
          ? "Comfortable"
          : affordability <= 0.75
            ? "Tight but possible"
            : "Needs adjustment";

    return {
      horizon,
      emergencyNeed,
      monthlySurplus,
      adjustedSurplus,
      safeAllocation,
      growthAllocation,
      requiredMonthly,
      monthlySafe,
      monthlyGrowth,
      healthScore,
      status,
      adjustedRequiredShare,
    };
  }, [age, dependents, expenses, goalAmount, incomeShock, liabilities, risk, salary, savings, stability, timeline]);

  const productPlan = useMemo(
    () => getProductPlan(timeline, risk, plan.safeAllocation),
    [plan.safeAllocation, risk, timeline],
  );

  const nextActions = [
    savings < plan.emergencyNeed
      ? `Move ${formatMoney(Math.min(plan.emergencyNeed - savings, plan.monthlySurplus))} first into an emergency bucket.`
      : "Keep emergency money separate from growth investments.",
    `Start an auto-transfer of ${formatMoney(plan.requiredMonthly)} on salary day.`,
    timeline <= 12
      ? "Keep the goal mostly in savings, FD, RD, or liquid-fund style buckets."
      : "Split the plan into a safe bucket and a controlled growth bucket.",
  ];

  const goalYears = Math.max(timeline / 12, 0.1);
  const isLongGoal = timeline > 60;
  const feasibilityLine =
    plan.requiredMonthly <= plan.monthlySurplus * 0.45
      ? "This goal looks achievable without putting too much pressure on monthly cash flow."
      : plan.requiredMonthly <= plan.monthlySurplus * 0.75
        ? "This goal is possible, but it will need discipline because it uses a large part of monthly surplus."
        : "This goal needs adjustment: either increase the timeline, reduce the target, or add more upfront savings.";
  const safetyMessage = savings < plan.emergencyNeed
    ? `Before investing aggressively, build your emergency fund toward ${formatMoney(plan.emergencyNeed)}. You currently have ${formatMoney(savings)}.`
    : "Your emergency fund is reasonably covered, so the plan can allow a controlled growth bucket.";
  const generatedAnswer = [
    `For your goal "${goalName}" of ${formatMoney(goalAmount)} in ${goalYears.toFixed(goalYears >= 10 ? 0 : 1)} years, WealthPulse estimates you need about ${formatMoney(plan.requiredMonthly)} per month.`,
    feasibilityLine,
    safetyMessage,
    isLongGoal
      ? `Because this is not a short-term parking goal, use a product mix like ${productPlan.map((item) => `${item.pct}% ${item.name}`).join(", ")}.`
      : `${plan.horizon.label} goals should not be treated like trading portfolios. Use a product mix like ${productPlan.map((item) => `${item.pct}% ${item.name}`).join(", ")}.`,
    notes.trim() ? `Your note was considered: ${notes.trim()}` : "No extra constraints were added by you.",
  ];

  const generateAnswer = () => {
    setAnswerGenerated(true);
    requestAnimationFrame(() => {
      document.getElementById("planner-answer")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 pb-24">
      <section className="grid items-end gap-6 rounded-3xl bg-hero px-5 py-7 text-hero-foreground sm:px-8 sm:py-9 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h1 className="max-w-[16em] text-4xl font-extrabold leading-[1.02] sm:text-5xl sm:leading-[1.02]">Decide what the money is for, then where it goes</h1>
          <p className="mt-3 max-w-[36em]">
            Fill in your profile and one goal. You get a monthly amount, a safety check and the next steps in plain English.
          </p>
        </div>
        <div>
          <p className="font-semibold">Plan readiness</p>
          <p className="font-display text-6xl font-extrabold leading-none">
            {plan.healthScore}
            <span className="ml-1 text-2xl font-bold">/ 100</span>
          </p>
          <p className="mt-2 text-sm"><strong>{plan.horizon.label}.</strong> {plan.horizon.description}</p>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                1. Your money
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                These details decide affordability, emergency cushion, and how much risk is sensible.
              </p>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label>User type</Label>
                <Select value={persona} onValueChange={(value) => setPersona(value as Persona)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(personaLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Age</Label>
                  <Input type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} />
                </div>
                <div className="grid gap-2">
                  <Label>Dependents</Label>
                  <Input type="number" value={dependents} onChange={(e) => setDependents(Number(e.target.value))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Monthly income</Label>
                  <Input type="number" value={salary} onChange={(e) => setSalary(Number(e.target.value))} />
                </div>
                <div className="grid gap-2">
                  <Label>Monthly expenses</Label>
                  <Input type="number" value={expenses} onChange={(e) => setExpenses(Number(e.target.value))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Current savings</Label>
                  <Input type="number" value={savings} onChange={(e) => setSavings(Number(e.target.value))} />
                </div>
                <div className="grid gap-2">
                  <Label>Liabilities</Label>
                  <Input type="number" value={liabilities} onChange={(e) => setLiabilities(Number(e.target.value))} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Income stability</Label>
                <Select value={stability} onValueChange={(value) => setStability(value as Stability)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stable">Stable salary</SelectItem>
                    <SelectItem value="variable">Variable income</SelectItem>
                    <SelectItem value="uncertain">Uncertain for now</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Risk comfort</Label>
                <Select value={risk} onValueChange={(value) => setRisk(value as Risk)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(riskLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                2. Your goal
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Write the goal exactly like you would ask a financial coach.
              </p>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label>Goal name</Label>
                <Input value={goalName} onChange={(e) => setGoalName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Target amount</Label>
                  <Input type="number" value={goalAmount} onChange={(e) => setGoalAmount(Number(e.target.value))} />
                </div>
                <div className="grid gap-2">
                  <Label>Timeline months</Label>
                  <Input type="number" value={timeline} onChange={(e) => setTimeline(Number(e.target.value))} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Anything else to consider</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} />
              </div>
              <Button onClick={generateAnswer} className="gap-2">
                Generate answer
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card id="planner-answer" className="border-primary/25">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl">
                3. The answer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!answerGenerated ? (
                <div className="rounded-lg border border-dashed border-border/80 bg-background/40 p-5 text-sm text-muted-foreground">
                  Fill the left side and click <span className="font-semibold text-foreground">Generate answer</span>. The text you type in “Anything else to consider” will be answered here.
                </div>
              ) : (
                <>
                  <div className="rounded-lg border border-border/70 bg-background/45 p-4">
                    <p className="text-sm font-semibold text-foreground">Short answer</p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{generatedAnswer[0]}</p>
                  </div>
                  <div className="space-y-3">
                    {generatedAnswer.slice(1).map((line) => (
                      <div key={line} className="flex gap-3 rounded-lg border border-border/60 bg-background/35 p-3">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <p className="text-sm leading-6 text-muted-foreground">{line}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="text-2xl">
                Your monthly plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-x-8 divide-y divide-border md:grid-cols-3 md:divide-y-0">
                <div className="py-3 md:py-0">
                  <p className="text-sm text-muted-foreground">Monthly action</p>
                  <p className="text-3xl font-bold leading-tight">{formatMoney(plan.requiredMonthly)}</p>
                  <p className="text-sm text-muted-foreground">{plan.status}</p>
                </div>
                <div className="py-3 md:py-0">
                  <p className="text-sm text-muted-foreground">Safe bucket</p>
                  <p className="text-3xl font-bold leading-tight">{plan.safeAllocation}%</p>
                  <p className="text-sm text-muted-foreground">{formatMoney(plan.monthlySafe)} monthly</p>
                </div>
                <div className="py-3 md:py-0">
                  <p className="text-sm text-muted-foreground">Growth bucket</p>
                  <p className="text-3xl font-bold leading-tight">{plan.growthAllocation}%</p>
                  <p className="text-sm text-muted-foreground">{formatMoney(plan.monthlyGrowth)} monthly</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl">
                Where should the monthly money go?
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Prototype allocation only. It maps your timeline and risk comfort into common India-friendly buckets.
              </p>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden -mx-2 rounded-2xl bg-hero px-4 pb-6 pt-3 text-hero-foreground sm:mx-0 sm:px-8">
                <Tiffin
                  toggle
                  tiers={productPlan.map((item) => ({
                    key: item.name,
                    label: item.name,
                    detail: `${formatMoney(plan.requiredMonthly * (item.pct / 100))} a month`,
                    share: item.pct / 100,
                  }))}
                />
              </div>
              <dl className="mt-4 divide-y divide-border">
                {productPlan.map((item) => (
                  <div key={item.name} className="flex justify-between gap-4 py-2.5">
                    <dt className="font-semibold">{item.name}</dt>
                    <dd className="text-right text-muted-foreground">{item.role}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="explain" className="w-full">
        <TabsList className="grid w-full max-w-lg grid-cols-3">
          <TabsTrigger value="explain">Explain</TabsTrigger>
          <TabsTrigger value="nudges">Nudges</TabsTrigger>
          <TabsTrigger value="simulate">What if</TabsTrigger>
        </TabsList>
        <TabsContent value="explain" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  Why this plan?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>
                  {goalName} is {/^[aeiou]/i.test(plan.horizon.label) ? "an" : "a"} {plan.horizon.label.toLowerCase()} goal, so the app avoids treating it like a trading portfolio.
                </p>
                <p>
                  Your monthly surplus is {formatMoney(plan.monthlySurplus)}. The required action uses {Math.round((plan.requiredMonthly / Math.max(plan.monthlySurplus, 1)) * 100)}% of that surplus.
                </p>
                <p>
                  Emergency target: {formatMoney(plan.emergencyNeed)} based on expenses, dependents, and income stability.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  What can go wrong?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>Income volatility can make the monthly transfer hard to sustain.</p>
                <p>A market correction can hurt the growth bucket if the goal date is close.</p>
                <p>Large unplanned family expenses can break the plan if emergency money is mixed with investments.</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="nudges" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            {nextActions.map((action) => (
              <Card key={action}>
                <CardContent className="flex gap-3 p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <p className="text-sm text-muted-foreground">{action}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="simulate" className="mt-4">
          <Card>
            <CardContent className="grid gap-6 p-5 lg:grid-cols-[1fr_280px]">
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Income drop</Label>
                    <span className="text-sm text-muted-foreground">{incomeShock}%</span>
                  </div>
                  <Slider aria-label="Income drop" value={[incomeShock]} min={0} max={60} step={5} onValueChange={([value]) => setIncomeShock(value)} />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Expense increase</Label>
                    <span className="text-sm text-muted-foreground">{expenseShock}%</span>
                  </div>
                  <Slider aria-label="Expense increase" value={[expenseShock]} min={0} max={60} step={5} onValueChange={([value]) => setExpenseShock(value)} />
                </div>
              </div>
              <div className="rounded-lg border border-border/70 bg-muted/20 p-4">
                <p className="text-sm text-muted-foreground">Stress result</p>
                <p className="mt-2 text-2xl font-bold">{formatMoney(plan.adjustedSurplus)}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  The plan uses {plan.adjustedRequiredShare > 9 ? "more than all" : `${Math.round(plan.adjustedRequiredShare * 100)}% of`} stressed monthly surplus.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <dl className="flex flex-wrap gap-x-10 gap-y-3 border-y border-border py-4">
        {[
          { label: "Profile", value: personaLabels[persona] },
          { label: "Horizon", value: plan.horizon.label },
          { label: "Safety", value: `${plan.safeAllocation}%` },
          { label: "Growth", value: `${plan.growthAllocation}%` },
        ].map((item) => (
          <div key={item.label}>
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="font-semibold">{item.value}</dd>
          </div>
        ))}
      </dl>

      <Card className="border-primary/20">
        <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-semibold">
              Future step
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Connect real cash-flow signals from bank and UPI notifications to update this plan automatically every month.
            </p>
          </div>
          <Button onClick={generateAnswer} className="gap-2">
            Generate answer
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default GoalPlanner;
