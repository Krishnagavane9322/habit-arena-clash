import { motion } from 'framer-motion';
import { Lock, Clock, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { PowerUp } from '@/data/arenaData';

interface PowerUpPanelProps {
  powerUps: PowerUp[];
  onUsePowerUp: (powerUp: PowerUp) => void;
  userLevel: number;
}

export function PowerUpPanel({ powerUps, onUsePowerUp, userLevel }: PowerUpPanelProps) {
  const categoryColors = {
    time: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
    protection: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
    boost: 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30',
    revival: 'from-red-500/20 to-pink-500/20 border-red-500/30'
  };

  return (
    <div className="gaming-card p-4">
      <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
        ⚡ Power-Ups
      </h3>
      
      <div className="grid grid-cols-2 gap-3">
        {powerUps.map((powerUp) => {
          const isAvailable = !powerUp.isLocked && (powerUp.usesRemaining ?? 0) > 0;
          const needsHigherLevel = powerUp.requiredLevel > userLevel;

          return (
            <Tooltip key={powerUp.id}>
              <TooltipTrigger asChild>
                <motion.div
                  whileHover={isAvailable ? { scale: 1.05 } : {}}
                  whileTap={isAvailable ? { scale: 0.95 } : {}}
                  className={cn(
                    "relative p-3 rounded-lg border bg-gradient-to-br transition-all cursor-pointer",
                    categoryColors[powerUp.category],
                    !isAvailable && "opacity-50 cursor-not-allowed"
                  )}
                  onClick={() => isAvailable && onUsePowerUp(powerUp)}
                >
                  {/* Lock Overlay */}
                  {powerUp.isLocked && (
                    <div className="absolute inset-0 bg-background/60 backdrop-blur-sm rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Lock className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
                        <span className="text-xs text-muted-foreground">Lvl {powerUp.requiredLevel}</span>
                      </div>
                    </div>
                  )}

                  {/* Icon */}
                  <div className="text-2xl mb-2">{powerUp.icon}</div>

                  {/* Name */}
                  <h4 className="font-medium text-sm text-foreground truncate">{powerUp.name}</h4>

                  {/* Uses Remaining */}
                  {!powerUp.isLocked && powerUp.usesRemaining !== undefined && (
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Uses:</span>
                      <Badge variant="secondary" className="text-xs px-1.5">
                        {powerUp.usesRemaining}
                      </Badge>
                    </div>
                  )}

                  {/* Cooldown Timer */}
                  {powerUp.lastUsed && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>{powerUp.cooldown}h cooldown</span>
                    </div>
                  )}
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs">
                <div className="space-y-2">
                  <p className="font-semibold">{powerUp.name}</p>
                  <p className="text-sm text-muted-foreground">{powerUp.description}</p>
                  <p className="text-xs text-primary">{powerUp.effect}</p>
                  {needsHigherLevel && (
                    <p className="text-xs text-gaming-hp">Requires Level {powerUp.requiredLevel}</p>
                  )}
                </div>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}
