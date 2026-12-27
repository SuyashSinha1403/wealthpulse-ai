import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TiffinTier {
  key: string;
  label: string;
  /** Text beside the tier, usually the rupee amount. */
  detail: string;
  /** Share of the whole, 0 to 1. A bigger share gets a taller box. */
  share: number;
  onClick?: () => void;
}

interface TiffinProps {
  tiers: TiffinTier[];
  className?: string;
  /** Shorter boxes with one-line labels, for places where height matters. Falls back to the full size when narrow. */
  compact?: boolean;
  /** Show the open/close control under the tiffin. */
  toggle?: boolean;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Side space for the carrier frame and its clips. */
const SIDE = 20;
const BASE = 9;

/** Box heights. They stay squat however few there are, because a tall one stops looking like a tiffin. */
function boxHeights(shares: number[], small: boolean, narrow: boolean) {
  const n = shares.length;
  const min = small ? 20 : narrow ? 41 : 48;
  const extra = small ? [0, 26, 56, 48][n] ?? 36 : (narrow ? [0, 14, 36, 50][n] ?? 52 : [0, 30, 66, 100][n] ?? 120);
  return shares.map((share) => Math.round(min + Math.min(share, 1) * extra));
}

/** An Indian tiffin carrier: round steel boxes held by a side frame, with a flat lid, clips and a carrying handle. */
export function Tiffin({ tiers, className, compact = false, toggle = false }: TiffinProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(prefersReducedMotion);
  const [box, setBox] = useState(560);
  const id = useId().replace(/:/g, "");

  // Open once, when it first comes into view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox(el.clientWidth || 560);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    if (prefersReducedMotion()) return () => resize.disconnect();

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
      resize.disconnect();
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, []);

  const n = tiers.length;
  const narrow = box < (compact ? 370 : 430);
  const small = compact && !narrow;
  const width = narrow ? Math.round(Math.min(box * 0.5, 190)) : small ? (box < 460 ? 208 : 236) : 292;
  const gap = small ? 5.5 : narrow ? 10 : 12;
  const curve = small ? 5 : narrow ? 6 : 9;
  const lidH = small ? 9 : 13;
  const handleH = small ? 24 : narrow ? 34 : 42;

  const left = SIDE;
  const right = width - SIDE;
  const mid = width / 2;
  const rx = mid - left;
  const heights = boxHeights(tiers.map((tier) => tier.share), small, narrow);

  // Positions with the tiffin open. Closed, each piece drops by the gaps below it.
  const lidY = handleH + curve;
  const tops: number[] = [];
  let y = lidY + lidH + gap;
  heights.forEach((h) => {
    tops.push(y);
    y += h + gap;
  });
  const floor = y - gap;
  const height = floor + curve + BASE + 2;
  const drop = (pieces: number) => (open ? "translateY(0px)" : `translateY(${pieces * gap}px)`);

  const railL = left - 9;
  const railR = right + 9;
  const grip = Math.min(rx * 0.62, 58);

  return (
    <div ref={ref} className={cn("min-w-0", className)}>
      <div className="relative" style={{ height }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="absolute left-0 top-0 overflow-visible">
          <defs>
            <linearGradient id={`${id}s`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="var(--steel-1)" />
              <stop offset="0.16" stopColor="var(--steel-2)" />
              <stop offset="0.3" stopColor="var(--steel-3)" />
              <stop offset="0.62" stopColor="var(--steel-2)" />
              <stop offset="0.88" stopColor="var(--steel-1)" />
              <stop offset="1" stopColor="var(--steel-2)" />
            </linearGradient>
            <clipPath id={`${id}c`}>
              <rect x="-20" y="-20" width={width + 40} height={floor + curve + 22} />
            </clipPath>
          </defs>

          {/* Carrier frame: two flat side bars that meet in a handle, standing on a base ring */}
          <g clipPath={`url(#${id}c)`}>
            <path
              className="tiffin-move"
              style={{ transform: drop(n) }}
              d={`M${railL} ${height + n * gap}V${handleH * 0.62}Q${railL} 5 ${railL + 26} 5H${railR - 26}Q${railR} 5 ${railR} ${handleH * 0.62}V${height + n * gap}`}
              fill="none"
              stroke="var(--steel-frame)"
              strokeWidth={small ? 5 : 6.5}
            />
          </g>
          <rect
            className="tiffin-move"
            style={{ transform: drop(n) }}
            x={mid - grip}
            y={small ? 0.5 : 0}
            width={grip * 2}
            height={small ? 9 : 11}
            rx={small ? 4.5 : 5.5}
            fill="var(--steel-grip)"
          />
          <path
            d={`M${railL - 3} ${floor - 3}V${floor + BASE - 3}Q${railL - 3} ${floor + BASE} ${railL} ${floor + BASE}Q${mid} ${floor + BASE + curve * 2.1} ${railR} ${floor + BASE}Q${railR + 3} ${floor + BASE} ${railR + 3} ${floor + BASE - 3}V${floor - 3}Z`}
            fill="var(--steel-frame)"
          />

          {/* Boxes, lowest first so each one sits in the rim of the box below */}
          {tiers
            .map((tier, i) => {
              const t = tops[i];
              const h = heights[i];
              const lip = small ? 5 : 7;
              const pct = Math.round(tier.share * 100);
              const r = Math.min(small ? 6 : 11, h / 3);
              return (
                <g key={tier.key} className="tiffin-move" style={{ transform: drop(n - 1 - i), transitionDelay: `${(n - 1 - i) * 45}ms` }}>
                  {/* open mouth */}
                  <ellipse cx={mid} cy={t} rx={rx + 1} ry={curve} fill="var(--steel-inside)" stroke="var(--steel-2)" strokeWidth="1.5" />
                  {/* round body, narrowing at the foot */}
                  <path
                    d={`M${left + 2} ${t}V${t + h - r}Q${left + 2} ${t + h - 1} ${left + 2 + r} ${t + h}Q${mid} ${t + h + curve * 1.7} ${right - 2 - r} ${t + h}Q${right - 2} ${t + h - 1} ${right - 2} ${t + h - r}V${t}Q${mid} ${t + curve * 2} ${left + 2} ${t}Z`}
                    fill={`url(#${id}s)`}
                  />
                  {/* rolled rim */}
                  <path
                    d={`M${left - 2} ${t}Q${mid} ${t + curve * 2} ${right + 2} ${t}V${t + lip}Q${mid} ${t + lip + curve * 2} ${left - 2} ${t + lip}Z`}
                    fill={`url(#${id}s)`}
                    stroke="var(--steel-line)"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                  {/* lugs that hold the box to the frame */}
                  <rect x={railL - 6} y={t + h * 0.42} width="17" height={small ? 6 : 9} rx="2" fill="var(--steel-1)" stroke="var(--steel-line)" strokeWidth="0.75" />
                  <rect x={railR - 11} y={t + h * 0.42} width="17" height={small ? 6 : 9} rx="2" fill="var(--steel-1)" stroke="var(--steel-line)" strokeWidth="0.75" />
                  <text
                    x={mid}
                    y={t + (h + lip + curve * 1.8) / 2 + (small ? 4 : 6)}
                    textAnchor="middle"
                    fill="#0d2027"
                    className="font-display font-bold"
                    fontSize={small ? 15 : narrow ? 19 : 22}
                  >
                    {pct < 1 && tier.share > 0 ? "<1" : pct}%
                  </text>
                </g>
              );
            })
            .reverse()}

          {/* Flat lid and its clips. It lifts level. */}
          <g className="tiffin-move" style={{ transform: drop(n), transitionDelay: `${n * 45}ms` }}>
            <path
              d={`M${left - 3} ${lidY}V${lidY + lidH}Q${mid} ${lidY + lidH + curve * 2} ${right + 3} ${lidY + lidH}V${lidY}Z`}
              fill={`url(#${id}s)`}
              stroke="var(--steel-line)"
              strokeWidth="1"
            />
            <ellipse cx={mid} cy={lidY} rx={rx + 3} ry={curve} fill="var(--steel-3)" stroke="var(--steel-line)" strokeWidth="1" />
            <ellipse cx={mid} cy={lidY} rx={rx * 0.72} ry={curve * 0.62} fill="none" stroke="var(--steel-1)" strokeWidth="1.5" />
            {[
              { x: railL, turn: 26 },
              { x: railR, turn: -26 },
            ].map((clip) => (
              <g
                key={clip.x}
                className="tiffin-move"
                style={{ transform: open ? `rotate(${clip.turn}deg)` : "rotate(0deg)", transformOrigin: `${clip.x}px ${lidY + 2}px` }}
              >
                <rect x={clip.x - 5.5} y={lidY - 4} width="11" height={small ? 24 : 32} rx="4" fill="var(--steel-grip)" />
                <circle cx={clip.x} cy={lidY + 2} r="2" fill="var(--steel-3)" />
              </g>
            ))}
          </g>
        </svg>

        <ul>
          {tiers.map((tier, i) => {
            const text = (
              <span
                className={cn("tiffin-label flex min-w-0 leading-tight", small ? "w-full items-baseline gap-3" : "flex-col")}
                style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateX(-14px)", transitionDelay: open ? `${120 + i * 45}ms` : "0ms" }}
              >
                <span className={cn("font-semibold leading-tight", narrow ? "text-[0.9375rem]" : "text-base", small && "truncate")}>{tier.label}</span>
                <span className={cn("whitespace-nowrap leading-tight", narrow ? "text-[0.9375rem]" : "text-base")}>{tier.detail}</span>
                <span className="sr-only">{Math.round(tier.share * 100)}%</span>
              </span>
            );
            const style = {
              top: tops[i] + (small ? 2 : 0),
              height: heights[i] + (small ? 4 : curve),
              paddingLeft: width + (narrow ? 6 : 14),
            };
            return (
              <li key={tier.key}>
                {tier.onClick ? (
                  <button
                    type="button"
                    onClick={tier.onClick}
                    style={style}
                    className="absolute inset-x-0 flex items-center rounded-xl text-left underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {text}
                  </button>
                ) : (
                  <div style={style} className="absolute inset-x-0 flex items-center">
                    {text}
                  </div>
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
