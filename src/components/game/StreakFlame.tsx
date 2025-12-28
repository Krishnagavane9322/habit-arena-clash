import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakFlameProps {
  streak: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function StreakFlame({ streak, className, size = "md" }: StreakFlameProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-lg",
  };

  if (streak === 0) {
    return (
      <div className={cn("flex items-center gap-1 text-muted-foreground", className)}>
        <Flame className={cn(sizeClasses[size], "opacity-40")} />
        <span className={cn("font-semibold", textSizes[size])}>0</span>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Flame 
        className={cn(
          sizeClasses[size], 
          "text-streak flame-pulse",
          streak >= 7 && "drop-shadow-[0_0_8px_hsl(var(--streak))]"
        )} 
      />
      <span className={cn("font-bold text-streak", textSizes[size])}>{streak}</span>
    </div>
  );
}
