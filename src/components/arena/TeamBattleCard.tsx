import { motion } from 'framer-motion';
import { Trophy, Users, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { HpBar } from '@/components/game/HpBar';
import { cn } from '@/lib/utils';
import type { TeamBattle } from '@/data/arenaData';

interface TeamBattleCardProps {
  team: TeamBattle;
  isUserTeam?: boolean;
}

export function TeamBattleCard({ team, isUserTeam }: TeamBattleCardProps) {
  const rankColors = {
    1: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/50',
    2: 'from-gray-300/20 to-slate-400/20 border-gray-400/50',
    3: 'from-orange-600/20 to-amber-700/20 border-orange-600/50'
  };

  const rankIcons = {
    1: '🥇',
    2: '🥈',
    3: '🥉'
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={cn(
        "gaming-card p-5 transition-all",
        isUserTeam && "ring-2 ring-primary/50",
        rankColors[team.rank as keyof typeof rankColors] || ""
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {/* Rank Badge */}
          <div className="text-2xl">
            {rankIcons[team.rank as keyof typeof rankIcons] || `#${team.rank}`}
          </div>
          <div>
            <h3 className="font-display font-semibold text-foreground">{team.teamName}</h3>
            {team.collegeName && (
              <Badge variant="outline" className="text-xs mt-1">
                {team.collegeName}
              </Badge>
            )}
          </div>
        </div>
        {isUserTeam && (
          <Badge className="bg-primary/20 text-primary">Your Team</Badge>
        )}
      </div>

      {/* Team HP Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-muted-foreground">Team HP</span>
          <span className="text-foreground">{team.totalHp}/{team.maxHp}</span>
        </div>
        <HpBar current={team.totalHp} max={team.maxHp} showLabel={false} />
      </div>

      {/* Team XP */}
      <div className="flex items-center gap-2 mb-4 p-3 rounded-lg bg-gaming-xp/10">
        <Zap className="w-5 h-5 text-gaming-xp" />
        <span className="text-foreground font-semibold">{team.totalXp.toLocaleString()} XP</span>
      </div>

      {/* Team Members */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Members ({team.members.length})</span>
        </div>
        <div className="flex -space-x-2">
          {team.members.map((member, index) => (
            <div key={member.id} className="relative group">
              <img
                src={member.avatar}
                alt={member.username}
                className={cn(
                  "w-10 h-10 rounded-full border-2 border-card transition-transform hover:scale-110 hover:z-10",
                  member.status === 'submitted' && "ring-2 ring-gaming-success",
                  member.status === 'failed' && "ring-2 ring-gaming-hp"
                )}
                style={{ zIndex: team.members.length - index }}
              />
              {member.status === 'solving' && (
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-gaming-xp rounded-full animate-pulse" />
              )}
              
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover rounded text-xs text-foreground opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
                {member.username}
                <span className={cn(
                  "ml-1",
                  member.status === 'submitted' && "text-gaming-success",
                  member.status === 'solving' && "text-gaming-xp",
                  member.status === 'failed' && "text-gaming-hp"
                )}>
                  ({member.status})
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
