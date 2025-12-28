import { cn } from "@/lib/utils";

interface HpBarProps {
  current: number;
  max: number;
  className?: string;
  showLabel?: boolean;
  animated?: boolean;
}

export function HpBar({ current, max, className, showLabel = true, animated = true }: HpBarProps) {
  const percentage = Math.max(0, Math.min(100, (current / max) * 100));
  
  const getBarColor = () => {
    if (percentage > 60) return "bg-hp";
    if (percentage > 30) return "bg-xp";
    return "bg-destructive";
  };

  const getGlowColor = () => {
    if (percentage > 60) return "shadow-[0_0_10px_hsl(var(--hp)/0.5)]";
    if (percentage > 30) return "shadow-[0_0_10px_hsl(var(--xp)/0.5)]";
    return "shadow-[0_0_10px_hsl(var(--destructive)/0.5)]";
  };

  return (
    <div className={cn("w-full", className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs font-display uppercase tracking-wider text-muted-foreground">HP</span>
          <span className="text-xs font-semibold text-foreground">{current}/{max}</span>
        </div>
      )}
      <div className="bar-container">
        <div
          className={cn(
            "bar-fill",
            getBarColor(),
            getGlowColor(),
            animated && "transition-all duration-700"
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
