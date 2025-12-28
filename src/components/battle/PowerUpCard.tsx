import { PowerUp } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

interface PowerUpCardProps {
  powerUp: PowerUp;
  onUse?: () => void;
  className?: string;
}

export function PowerUpCard({ powerUp, onUse, className }: PowerUpCardProps) {
  return (
    <div
      className={cn(
        "card-gaming p-4 transition-all duration-300 relative overflow-hidden group",
        powerUp.isUnlocked
          ? "hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] cursor-pointer"
          : "opacity-60",
        className
      )}
      onClick={powerUp.isUnlocked ? onUse : undefined}
    >
      {/* Locked overlay */}
      {!powerUp.isUnlocked && (
        <div className="absolute inset-0 bg-background/60 flex items-center justify-center z-10">
          <Lock className="w-6 h-6 text-muted-foreground" />
        </div>
      )}

      {/* Icon */}
      <div className="text-4xl mb-3">{powerUp.icon}</div>

      {/* Info */}
      <h4 className="font-display text-sm font-bold text-foreground mb-1">
        {powerUp.name}
      </h4>
      <p className="text-xs text-muted-foreground mb-3">{powerUp.description}</p>

      {/* Effect & Cost */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-primary">{powerUp.effect}</span>
        <span className="text-xs font-bold text-xp">{powerUp.cost} XP</span>
      </div>

      {/* Hover effect */}
      {powerUp.isUnlocked && (
        <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
    </div>
  );
}
