import { cn } from "@/lib/utils";

interface XpBarProps {
  current: number;
  className?: string;
  showLabel?: boolean;
}

export function XpBar({ current, className, showLabel = true }: XpBarProps) {
  // XP resets every 1000 for next level
  const levelXp = current % 1000;
  const percentage = (levelXp / 1000) * 100;

  return (
    <div className={cn("w-full", className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs font-display uppercase tracking-wider text-muted-foreground">XP</span>
          <span className="text-xs font-semibold text-xp">{current} XP</span>
        </div>
      )}
      <div className="bar-container">
        <div
          className="bar-fill bg-xp shadow-[0_0_10px_hsl(var(--xp)/0.5)] transition-all duration-700"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
