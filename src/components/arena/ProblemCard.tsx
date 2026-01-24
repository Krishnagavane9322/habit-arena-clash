import { motion } from 'framer-motion';
import { Clock, Users, Zap, Trophy, Flame } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ArenaProblem } from '@/data/arenaData';

interface ProblemCardProps {
  problem: ArenaProblem;
  onSelect: (problem: ArenaProblem) => void;
}

export function ProblemCard({ problem, onSelect }: ProblemCardProps) {
  const difficultyColors = {
    easy: 'bg-gaming-success/20 text-gaming-success border-gaming-success/30',
    medium: 'bg-gaming-xp/20 text-gaming-xp border-gaming-xp/30',
    hard: 'bg-gaming-hp/20 text-gaming-hp border-gaming-hp/30'
  };

  // Use actual database fields from Problem model
  const solvedCount = problem.solvedBy || 0;
  const submissionsCount = problem.participants || 0;
  const successRate = submissionsCount > 0 ? Math.round((solvedCount / submissionsCount) * 100) : 0;

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="relative"
    >
      <div className={cn(
        "gaming-card p-5 cursor-pointer transition-all duration-300 hover:border-primary/50",
        problem.isSolved && "border-gaming-success/30 bg-gaming-success/5",
        problem.isDailyChallenge && "border-gaming-xp/50 bg-gaming-xp/5"
      )}>
        {/* Daily Challenge Badge */}
        {problem.isDailyChallenge && (
          <div className="absolute -top-2 -right-2">
            <Badge className="bg-gaming-xp text-background font-bold animate-pulse">
              <Flame className="w-3 h-3 mr-1" />
              Daily
            </Badge>
          </div>
        )}

        {/* Solved Indicator */}
        {problem.isSolved && (
          <div className="absolute top-3 right-3">
            <div className="w-6 h-6 rounded-full bg-gaming-success/20 flex items-center justify-center">
              <Trophy className="w-4 h-4 text-gaming-success" />
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className="flex-1">
            <h3 className="font-display font-semibold text-foreground text-lg mb-1 line-clamp-1">
              {problem.title}
            </h3>
            <Badge variant="outline" className={cn("text-xs", difficultyColors[problem.difficulty])}>
              {problem.difficulty.toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Category */}
        <div className="mb-4">
          <Badge variant="secondary" className="text-xs">
            {problem.category}
          </Badge>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Zap className="w-3 h-3 text-gaming-xp" />
            <span>{problem.xpReward} XP</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>{problem.timeLimit}m</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="w-3 h-3" />
            <span>{submissionsCount.toLocaleString()}</span>
          </div>
        </div>

        {/* Success Rate Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Success Rate</span>
            <span className="text-foreground font-medium">{successRate}%</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-gaming-hp via-gaming-xp to-gaming-success rounded-full transition-all duration-500"
              style={{ width: `${successRate}%` }}
            />
          </div>
        </div>

        {/* Action Button */}
        <Button 
          variant="gaming" 
          className="w-full"
          onClick={() => onSelect(problem)}
        >
          {problem.isSolved ? 'Solve Again' : 'Start Challenge'}
        </Button>
      </div>
    </motion.div>
  );
}
