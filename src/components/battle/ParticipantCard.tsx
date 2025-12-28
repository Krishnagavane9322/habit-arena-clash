import { Participant } from "@/data/mockData";
import { HpBar } from "@/components/game/HpBar";
import { XpBar } from "@/components/game/XpBar";
import { StreakFlame } from "@/components/game/StreakFlame";
import { StatusBadge } from "@/components/game/StatusBadge";
import { cn } from "@/lib/utils";

interface ParticipantCardProps {
  participant: Participant;
  isCurrentUser?: boolean;
  className?: string;
}

export function ParticipantCard({ participant, isCurrentUser, className }: ParticipantCardProps) {
  return (
    <div
      className={cn(
        "card-gaming p-4 transition-all duration-300",
        isCurrentUser && "ring-2 ring-primary",
        participant.status === "eliminated" && "opacity-60",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="relative">
          <img
            src={participant.avatar}
            alt={participant.username}
            className={cn(
              "w-12 h-12 rounded-full border-2",
              participant.status === "active" && "border-primary",
              participant.status === "missed_today" && "border-xp",
              participant.status === "eliminated" && "border-destructive grayscale"
            )}
          />
          {participant.status === "active" && (
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-hp rounded-full border-2 border-card" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-display text-sm font-bold text-foreground truncate">
              {participant.username}
            </h4>
            {isCurrentUser && (
              <span className="text-xs px-1.5 py-0.5 bg-primary/20 text-primary rounded font-semibold">
                You
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Rank #{participant.rank}</span>
            <StreakFlame streak={participant.currentStreak} size="sm" />
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="mb-3">
        <StatusBadge status={participant.status} />
      </div>

      {/* Bars */}
      <div className="space-y-2">
        <HpBar current={participant.hp} max={participant.maxHp} />
        <XpBar current={participant.xp} />
      </div>
    </div>
  );
}
