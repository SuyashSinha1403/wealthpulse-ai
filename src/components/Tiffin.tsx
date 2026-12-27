import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TiffinTier {
  key: string;
  label: string;
  /** Text beside the tier, usually the rupee amount. */
  detail: string;
  /** Share of the whole, 0 to 1. Sets the height of the tier. */
  share: number;
  onClick?: () => void;
}

interface TiffinProps {
  tiers: TiffinTier[];
  className?: string;
  /** Height in px shared out between the tiers, on top of each tier's minimum. */
  size?: number;
  /** Show the open/close control under the tiffin. */
  toggle?: boolean;
}

const GAP = 14;
const MIN_TIER = 46;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A stacked steel lunchbox. Each tier is as tall as its share of the money. */
export function Tiffin({ tiers, className, size = 240, toggle = false }: TiffinProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(prefersReducedMotion);

  // Open once, when it first comes into view.
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = setTimeout(() => setOpen(true), 450);
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, []);

  const count = tiers.length;

  return (
    <div ref={ref} className={cn("min-w-0", className)}>
      <div style={{ paddingTop: count * GAP + 26 }}>
        <div
          className="tiffin-lid flex w-[48%] sm:w-[56%] flex-col items-center"
          aria-hidden="true"
          style={{ transform: open ? `translateY(-${count * GAP + 18}px) rotate(-6deg)` : "none" }}
        >
          <div className="h-5 w-[44%] rounded-t-3xl border-[10px] border-b-0" style={{ borderColor: "var(--steel-handle)" }} />
          <div className="tiffin-steel h-7 w-full rounded-t-[2.25rem] rounded-b" />
        </div>
        <ul>
          {tiers.map((tier, i) => {
            const pct = Math.round(tier.share * 100);
            const body = (
              <>
                <span
                  className="tiffin-steel flex w-[48%] sm:w-[56%] shrink-0 items-center justify-center rounded-b-2xl rounded-t border-t-[6px] font-display text-2xl font-bold"
                  style={{ borderColor: "var(--steel-rim)" }}
                >
                  {pct < 1 && tier.share > 0 ? "<1" : pct}%
                </span>
                <span
                  className="tiffin-label flex min-w-0 flex-col justify-center leading-tight"
                  style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateX(-16px)" }}
                >
                  <span className="text-[0.9375rem] font-semibold leading-tight sm:text-base">{tier.label}</span>
                  <span className="whitespace-nowrap text-[0.9375rem] leading-tight sm:text-base">{tier.detail}</span>
                </span>
              </>
            );
            const rowClass = "flex h-full w-full items-stretch gap-3 text-left sm:gap-4";
            return (
              <li
                key={tier.key}
                className="tiffin-tier"
                style={{
                  height: Math.round(MIN_TIER + tier.share * size),
                  transform: open ? `translateY(-${(count - 1 - i) * GAP}px)` : "none",
                  transitionDelay: `${i * 60}ms`,
                }}
              >
                {tier.onClick ? (
                  <button
                    type="button"
                    onClick={tier.onClick}
                    className={cn(
                      rowClass,
                      "rounded-2xl underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-hero",
                    )}
                  >
                    {body}
                  </button>
                ) : (
                  <div className={rowClass}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      {toggle ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="mt-1 min-h-11 font-semibold underline underline-offset-4"
        >
          {open ? "Close the tiffin" : "Open the tiffin"}
        </button>
      ) : null}
    </div>
  );
}
