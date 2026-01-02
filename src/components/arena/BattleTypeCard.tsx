import { motion } from 'framer-motion';
import { Swords, Users, Trophy, Clock, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HpBar } from '@/components/game/HpBar';
import { cn } from '@/lib/utils';
import type { DSABattle } from '@/data/arenaData';

interface BattleTypeCardProps {
  battle: DSABattle;
  onJoin: (battle: DSABattle) => void;
}

export function BattleTypeCard({ battle, onJoin }: BattleTypeCardProps) {
  const typeConfig = {
    '1v1': { icon: Swords, label: '1v1 Speed Battle', color: 'text-gaming-hp' },
    'group': { icon: Users, label: 'Group Battle', color: 'text-gaming-xp' },
    'tournament': { icon: Trophy, label: 'Tournament', color: 'text-primary' }
  };

  const statusColors = {
    waiting: 'bg-gaming-xp/20 text-gaming-xp',
    active: 'bg-gaming-success/20 text-gaming-success animate-pulse',
    completed: 'bg-muted text-muted-foreground'
  };

  const difficultyColors = {
    easy: 'text-gaming-success',
    medium: 'text-gaming-xp',
    hard: 'text-gaming-hp'
  };

  const TypeIcon = typeConfig[battle.type].icon;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="gaming-card p-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={cn("p-2 rounded-lg bg-background", typeConfig[battle.type].color)}>
            <TypeIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{typeConfig[battle.type].label}</p>
            <h3 className="font-display font-semibold text-foreground">{battle.problemTitle}</h3>
          </div>
        </div>
        <Badge className={statusColors[battle.status]}>
          {battle.status.charAt(0).toUpperCase() + battle.status.slice(1)}
        </Badge>
      </div>

      {/* Difficulty & Rewards */}
      <div className="flex items-center gap-4 mb-4 text-sm">
        <span className={cn("font-medium", difficultyColors[battle.difficulty])}>
          {battle.difficulty.toUpperCase()}
        </span>
        <div className="flex items-center gap-1 text-gaming-xp">
          <Zap className="w-4 h-4" />
          <span>{battle.xpReward} XP</span>
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>{battle.timeLimit}m</span>
        </div>
      </div>

      {/* Participants */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-muted-foreground">Participants</span>
          <span className="text-foreground">{battle.participants.length}/{battle.maxParticipants}</span>
        </div>
        <div className="flex -space-x-2">
          {battle.participants.map((participant, index) => (
            <div key={participant.id} className="relative">
              <img
                src={participant.avatar}
                alt={participant.username}
                className={cn(
                  "w-8 h-8 rounded-full border-2 border-card",
                  participant.status === 'submitted' && "ring-2 ring-gaming-success",
                  participant.status === 'failed' && "ring-2 ring-gaming-hp"
                )}
                style={{ zIndex: battle.participants.length - index }}
              />
              {participant.status === 'solving' && (
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-gaming-xp rounded-full animate-pulse" />
              )}
            </div>
          ))}
          {battle.participants.length < battle.maxParticipants && (
            <div className="w-8 h-8 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center text-muted-foreground text-xs">
              +{battle.maxParticipants - battle.participants.length}
            </div>
          )}
        </div>
      </div>

      {/* Winner (if completed) */}
      {battle.status === 'completed' && battle.winner && (
        <div className="mb-4 p-3 rounded-lg bg-gaming-success/10 border border-gaming-success/30">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-gaming-xp" />
            <span className="text-sm text-foreground">
              Winner: <span className="font-semibold text-gaming-success">
                {battle.participants.find(p => p.id === battle.winner)?.username}
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Action Button */}
      <Button
        variant={battle.status === 'completed' ? 'outline' : 'gaming'}
        className="w-full"
        onClick={() => onJoin(battle)}
        disabled={battle.status === 'completed'}
      >
        {battle.status === 'waiting' && 'Join Battle'}
        {battle.status === 'active' && 'Enter Battle'}
        {battle.status === 'completed' && 'View Results'}
      </Button>
    </motion.div>
  );
}
