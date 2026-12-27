import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemeChoice } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

const choices: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Same as device", icon: Monitor },
];

export function ThemeToggle({ showLabels = false, className }: { showLabels?: boolean; className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <div role="group" aria-label="Colour theme" className={cn("inline-flex rounded-full border border-foreground/25 p-1", className)}>
      {choices.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
          className={cn(
            "flex h-9 min-w-9 items-center justify-center gap-2 rounded-full px-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            theme === value ? "bg-primary text-primary-foreground" : "hover:bg-foreground/10",
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {showLabels ? <span>{label}</span> : null}
        </button>
      ))}
    </div>
  );
}
