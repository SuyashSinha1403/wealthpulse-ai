import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  subtitle?: string;
}

/** The WealthPulse pulse line, drawn in the text colour so it works on any ground. */
export function PulseMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="66 100 380 245"
      fill="none"
      stroke="currentColor"
      strokeWidth="26"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      className={cn("h-7 w-10 shrink-0", className)}
    >
      <path d="M78 208H170L193 287L212 255L232 286L262 118L298 329L320 270L348 330L382 208H434" />
    </svg>
  );
}

export function BrandMark({ className, subtitle }: BrandMarkProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <PulseMark />
      <div className="min-w-0">
        <p className="font-display text-2xl font-bold leading-none">WealthPulse</p>
        {subtitle ? <p className="mt-0.5 text-xs">{subtitle}</p> : null}
      </div>
    </div>
  );
}
