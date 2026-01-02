import { motion } from 'framer-motion';
import { Star, Lock, Unlock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { playerLevels } from '@/data/arenaData';

interface LevelProgressBarProps {
  currentXp: number;
  compact?: boolean;
}

export function LevelProgressBar({ currentXp, compact = false }: LevelProgressBarProps) {
  // Calculate current level
  const currentLevel = playerLevels.reduce((level, lvl) => {
    if (currentXp >= lvl.xpRequired) return lvl;
    return level;
  }, playerLevels[0]);

  const currentLevelIndex = playerLevels.findIndex(l => l.level === currentLevel.level);
  const nextLevel = playerLevels[currentLevelIndex + 1];

  // Calculate progress to next level
  const xpIntoCurrentLevel = currentXp - currentLevel.xpRequired;
  const xpForNextLevel = nextLevel ? nextLevel.xpRequired - currentLevel.xpRequired : 0;
  const progress = nextLevel ? (xpIntoCurrentLevel / xpForNextLevel) * 100 : 100;

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-primary-foreground font-bold">
            {currentLevel.level}
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{currentLevel.name}</p>
            <p className="text-xs text-muted-foreground">
              {nextLevel ? `${xpForNextLevel - xpIntoCurrentLevel} XP to Level ${nextLevel.level}` : 'Max Level!'}
            </p>
          </div>
        </div>
        {nextLevel && (
          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-primary to-gaming-xp"
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="gaming-card p-6">
      <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
        <Star className="w-5 h-5 text-gaming-xp" />
        Player Level
      </h3>

      {/* Current Level Display */}
      <div className="flex items-center gap-4 mb-6">
        <motion.div
          whileHover={{ scale: 1.1, rotate: 5 }}
          className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary via-purple-500 to-gaming-xp flex items-center justify-center text-2xl font-bold text-primary-foreground shadow-lg shadow-primary/30"
        >
          {currentLevel.level}
        </motion.div>
        <div>
          <h4 className="text-xl font-display font-bold text-foreground">{currentLevel.name}</h4>
          <p className="text-sm text-muted-foreground">
            {currentXp.toLocaleString()} Total XP
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      {nextLevel && (
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Progress to Level {nextLevel.level}</span>
            <span className="text-foreground font-medium">{Math.round(progress)}%</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-primary via-purple-500 to-gaming-xp relative"
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse" />
            </motion.div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {(xpForNextLevel - xpIntoCurrentLevel).toLocaleString()} XP needed for {nextLevel.name}
          </p>
        </div>
      )}

      {/* Current Perks */}
      <div className="mb-6">
        <h5 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          <Unlock className="w-4 h-4 text-gaming-success" />
          Unlocked Perks
        </h5>
        <div className="space-y-2">
          {playerLevels
            .filter(l => l.level <= currentLevel.level)
            .flatMap(l => l.perks)
            .map((perk, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-gaming-success">
                <span>✓</span>
                {perk}
              </div>
            ))}
        </div>
      </div>

      {/* Next Unlock */}
      {nextLevel && (
        <div className="p-3 rounded-lg bg-muted/50 border border-border">
          <div className="flex items-center gap-2 mb-1">
            <Lock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Next Unlock (Level {nextLevel.level})</span>
          </div>
          <ul className="space-y-1">
            {nextLevel.perks.map((perk, index) => (
              <li key={index} className="text-sm text-muted-foreground pl-6">
                • {perk}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
