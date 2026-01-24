import { Link } from "react-router-dom";
import { Battle } from "@/data/mockData";
import { HpBar } from "@/components/game/HpBar";
import { XpBar } from "@/components/game/XpBar";
import { StreakFlame } from "@/components/game/StreakFlame";
import { Button } from "@/components/ui/button";
import { Users, Clock, Calendar, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BattleCardProps {
  battle: Battle;
  userParticipant?: {
    hp: number;
    maxHp: number;
    xp: number;
    currentStreak: number;
  };
  className?: string;
}

export function BattleCard({ battle, userParticipant, className }: BattleCardProps) {
  const getDaysRemaining = () => {
    const end = new Date(battle.endDate);
    const now = new Date();
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  const getCurrentDay = () => {
    const start = new Date(battle.startDate);
    const now = new Date();
    const diff = Math.ceil((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, Math.min(diff, battle.duration));
  };

  const statusColors = {
    upcoming: "border-secondary",
    active: "border-primary",
    completed: "border-muted-foreground",
  };

  const categoryEmojis = {
    DSA: "💻",
    Gym: "💪",
    Reading: "📚",
    Meditation: "🧘",
    Coding: "⌨️",
    Custom: "🎯",
  };

  return (
    <div
      className={cn(
        "card-gaming p-5 border-l-4 transition-all duration-300 hover:shadow-[0_0_30px_hsl(var(--primary)/0.15)]",
        statusColors[battle.status],
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{categoryEmojis[battle.habitCategory]}</span>
            <span className="text-xs font-display uppercase tracking-wider text-muted-foreground">
              {battle.habitCategory}
            </span>
          </div>
          <h3 className="font-display text-lg font-bold text-foreground">{battle.name}</h3>
        </div>
        <span
          className={cn(
            "px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider",
            battle.status === "active" && "bg-primary/20 text-primary",
            battle.status === "upcoming" && "bg-secondary/20 text-secondary",
            battle.status === "completed" && "bg-muted text-muted-foreground"
          )}
        >
          {battle.status}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-4 text-center">
        <div className="bg-muted/50 rounded-lg p-2">
          <Calendar className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">Duration</p>
          <p className="font-semibold text-foreground">{battle.duration} days</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-2">
          <Users className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">Players</p>
          <p className="font-semibold text-foreground">
            {battle.currentParticipants}/{battle.maxParticipants}
          </p>
        </div>
        <div className="bg-muted/50 rounded-lg p-2">
          <Clock className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">
            {battle.status === "active" ? "Day" : "Starts"}
          </p>
          <p className="font-semibold text-foreground">
            {battle.status === "active" 
              ? `${getCurrentDay()}/${battle.duration}`
              : battle.status === "upcoming"
              ? new Date(battle.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })
              : "Ended"
            }
          </p>
        </div>
      </div>

      {/* User Progress (if participant) */}
      {userParticipant && battle.status === "active" && (
        <div className="space-y-3 mb-4 p-3 bg-muted/30 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-display uppercase tracking-wider text-muted-foreground">
              Your Progress
            </span>
            <StreakFlame streak={userParticipant.currentStreak} size="sm" />
          </div>
          <HpBar current={userParticipant.hp} max={userParticipant.maxHp} />
          <XpBar current={userParticipant.xp} />
        </div>
      )}

      {/* Action */}
      <Link to={`/battle/${battle._id || battle.id}`}>
        <Button variant="gaming" className="w-full group">
          {battle.status === "active" ? "Enter Battle" : battle.status === "upcoming" ? "View Details" : "View Results"}
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </Link>
    </div>
  );
}
