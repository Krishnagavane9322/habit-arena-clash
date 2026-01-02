import { motion } from 'framer-motion';
import { Lock, Share2, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ArenaBadge } from '@/data/arenaData';

interface BadgeDisplayProps {
  badges: ArenaBadge[];
  onShare: (badge: ArenaBadge) => void;
  compact?: boolean;
}

export function BadgeDisplay({ badges, onShare, compact = false }: BadgeDisplayProps) {
  const rarityColors = {
    common: 'from-gray-500/20 to-slate-500/20 border-gray-500/30',
    rare: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30',
    epic: 'from-purple-500/20 to-violet-500/20 border-purple-500/30',
    legendary: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30'
  };

  const rarityLabels = {
    common: 'Common',
    rare: 'Rare',
    epic: 'Epic',
    legendary: 'Legendary'
  };

  const rarityTextColors = {
    common: 'text-gray-400',
    rare: 'text-blue-400',
    epic: 'text-purple-400',
    legendary: 'text-yellow-400'
  };

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        {badges.filter(b => b.isUnlocked).slice(0, 5).map((badge) => (
          <motion.div
            key={badge.id}
            whileHover={{ scale: 1.1 }}
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br border text-xl",
              rarityColors[badge.rarity]
            )}
            title={badge.name}
          >
            {badge.icon}
          </motion.div>
        ))}
        {badges.filter(b => b.isUnlocked).length > 5 && (
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-muted text-xs text-muted-foreground font-medium">
            +{badges.filter(b => b.isUnlocked).length - 5}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {badges.map((badge) => (
        <motion.div
          key={badge.id}
          whileHover={badge.isUnlocked ? { scale: 1.03, y: -4 } : {}}
          className={cn(
            "relative p-4 rounded-xl border bg-gradient-to-br transition-all",
            rarityColors[badge.rarity],
            !badge.isUnlocked && "opacity-50"
          )}
        >
          {/* Lock Overlay */}
          {!badge.isUnlocked && (
            <div className="absolute inset-0 bg-background/70 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <Lock className="w-8 h-8 text-muted-foreground" />
            </div>
          )}

          {/* Badge Icon */}
          <div className="text-4xl mb-3 text-center">{badge.icon}</div>

          {/* Badge Name */}
          <h4 className="font-display font-semibold text-foreground text-center mb-1 text-sm">
            {badge.name}
          </h4>

          {/* Rarity */}
          <div className="text-center mb-2">
            <Badge variant="outline" className={cn("text-xs", rarityTextColors[badge.rarity])}>
              {rarityLabels[badge.rarity]}
            </Badge>
          </div>

          {/* Description */}
          <p className="text-xs text-muted-foreground text-center mb-2 line-clamp-2">
            {badge.description}
          </p>

          {/* XP Bonus */}
          <div className="text-center text-xs text-gaming-xp font-medium mb-2">
            +{badge.xpBonus} XP Bonus
          </div>

          {/* Unlock Date */}
          {badge.isUnlocked && badge.unlockedAt && (
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-3">
              <Calendar className="w-3 h-3" />
              <span>{new Date(badge.unlockedAt).toLocaleDateString()}</span>
            </div>
          )}

          {/* Share Button */}
          {badge.isUnlocked && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs"
              onClick={() => onShare(badge)}
            >
              <Share2 className="w-3 h-3 mr-1" />
              Share
            </Button>
          )}

          {/* Requirement (for locked) */}
          {!badge.isUnlocked && (
            <p className="text-xs text-center text-muted-foreground">
              {badge.requirement}
            </p>
          )}
        </motion.div>
      ))}
    </div>
  );
}
