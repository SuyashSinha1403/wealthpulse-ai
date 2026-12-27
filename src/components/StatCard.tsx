import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRef, useCallback } from "react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: { value: string; positive: boolean };
  className?: string;
  onClick?: () => void;
  onLongPress?: () => void;
}

export function StatCard({ title, value, subtitle, trend, className, onClick, onLongPress }: StatCardProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef(false);

  const handlePointerDown = useCallback(() => {
    if (!onLongPress) return;
    didLongPress.current = false;
    timerRef.current = setTimeout(() => {
      didLongPress.current = true;
      onLongPress();
    }, 500);
  }, [onLongPress]);

  const handlePointerUp = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const handleClick = useCallback(() => {
    if (didLongPress.current) return;
    onClick?.();
  }, [onClick]);

  return (
    <div
      className={cn("stat-card", onClick && "cursor-pointer transition-colors hover:border-primary", className)}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="mt-0.5 text-xl font-bold leading-tight sm:text-2xl">{value}</p>
      {subtitle ? <p className="text-xs text-muted-foreground">{subtitle}</p> : null}
      {trend ? (
        <p className={cn("text-xs font-semibold", trend.positive ? "text-profit" : "text-loss")}>
          {trend.positive ? "Up" : "Down"} {trend.value}
        </p>
      ) : null}
    </div>
  );
}
