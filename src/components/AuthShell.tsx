import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { Tiffin } from "@/components/Tiffin";

const tiers = [
  { key: "safe", label: "Keep safe", detail: "FD, RD, liquid funds", share: 0.45 },
  { key: "grow", label: "Let it grow", detail: "Index and hybrid funds", share: 0.35 },
  { key: "spare", label: "Balance it", detail: "Gold", share: 0.2 },
];

/** Shared frame for the sign-in, sign-up and password pages. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-[1.05fr_1fr]">
      <aside className="flex flex-col bg-hero px-5 pb-6 pt-safe text-hero-foreground sm:px-8 lg:px-12 lg:pb-10">
        <div className="flex items-center justify-between gap-3 py-5">
          <BrandMark />
          <Link to="/" className="flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Home
          </Link>
        </div>
        <div className="hidden flex-1 flex-col justify-center gap-8 lg:flex">
          <h1 className="max-w-[11em] text-5xl font-extrabold leading-[1.02]">Turn what you earn and owe into a plan</h1>
          <Tiffin tiers={tiers} size={210} className="max-w-md" />
        </div>
      </aside>
      <main className="flex items-start justify-center px-5 py-8 sm:px-8 lg:items-center">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
