import { motion } from 'framer-motion';
import { Brain, Lightbulb, CheckCircle, Play } from 'lucide-react';
import { Puzzle } from '@/data/dsaData';
import { cn } from '@/lib/utils';

interface PuzzleCardProps {
  puzzle: Puzzle;
  onSelect: (puzzle: Puzzle) => void;
}

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  logic: Brain,
  pattern: Lightbulb,
  math: ({ className }) => <span className={className}>∑</span>,
  algorithm: ({ className }) => <span className={className}>{'{}'}</span>
};

const difficultyColors = {
  easy: 'text-gaming-success',
  medium: 'text-gaming-xp',
  hard: 'text-gaming-hp'
};

export function PuzzleCard({ puzzle, onSelect }: PuzzleCardProps) {
  const IconComponent = categoryIcons[puzzle.category];

  return (
    <motion.div
      whileHover={{ scale: 1.03, rotateY: 2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(puzzle)}
      className={cn(
        'gaming-card p-5 cursor-pointer relative overflow-hidden group',
        puzzle.isSolved && 'border-gaming-success/40'
      )}
    >
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-gaming-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="w-12 h-12 rounded-xl bg-gaming-accent/20 flex items-center justify-center">
            {IconComponent && <IconComponent className="w-6 h-6 text-gaming-accent" />}
          </div>
          
          {puzzle.isSolved ? (
            <CheckCircle className="w-6 h-6 text-gaming-success" />
          ) : (
            <Play className="w-6 h-6 text-muted-foreground group-hover:text-gaming-primary transition-colors" />
          )}
        </div>
        
        <h3 className="font-bold text-foreground mb-1">{puzzle.title}</h3>
        <p className="text-sm text-muted-foreground mb-3">{puzzle.description}</p>
        
        <div className="flex items-center justify-between">
          <span className={cn(
            'text-xs font-bold uppercase',
            difficultyColors[puzzle.difficulty]
          )}>
            {puzzle.difficulty}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gaming-xp">+{puzzle.xpReward} XP</span>
            <span className="text-sm font-semibold text-gaming-accent">+{puzzle.bpReward} BP</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
