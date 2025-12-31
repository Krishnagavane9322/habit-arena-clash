import { motion } from 'framer-motion';
import { CheckCircle, Lock, Play, Zap, Trophy } from 'lucide-react';
import { DSAQuestion } from '@/data/dsaData';
import { cn } from '@/lib/utils';

interface QuestionCardProps {
  question: DSAQuestion;
  onSelect: (question: DSAQuestion) => void;
}

const difficultyConfig = {
  easy: {
    label: 'Easy',
    className: 'bg-gaming-success/20 text-gaming-success border-gaming-success/30',
    glow: 'shadow-[0_0_15px_rgba(16,185,129,0.3)]'
  },
  medium: {
    label: 'Medium',
    className: 'bg-gaming-xp/20 text-gaming-xp border-gaming-xp/30',
    glow: 'shadow-[0_0_15px_rgba(245,158,11,0.3)]'
  },
  hard: {
    label: 'Hard',
    className: 'bg-gaming-hp/20 text-gaming-hp border-gaming-hp/30',
    glow: 'shadow-[0_0_15px_rgba(239,68,68,0.3)]'
  }
};

export function QuestionCard({ question, onSelect }: QuestionCardProps) {
  const config = difficultyConfig[question.difficulty];

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(question)}
      className={cn(
        'gaming-card p-4 cursor-pointer transition-all duration-300',
        question.isSolved && 'border-gaming-success/50',
        !question.isSolved && config.glow
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className={cn(
              'px-2 py-0.5 rounded text-xs font-bold border',
              config.className
            )}>
              {config.label}
            </span>
            <span className="text-xs text-muted-foreground">{question.category}</span>
          </div>
          
          <h3 className="font-bold text-foreground mb-1 truncate">{question.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">{question.description}</p>
          
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1 text-gaming-xp">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-semibold">+{question.xpReward} XP</span>
            </div>
            <div className="flex items-center gap-1 text-gaming-accent">
              <Trophy className="w-4 h-4" />
              <span className="text-sm font-semibold">+{question.bpReward} BP</span>
            </div>
          </div>
        </div>
        
        <div className="flex-shrink-0">
          {question.isSolved ? (
            <div className="w-10 h-10 rounded-full bg-gaming-success/20 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-gaming-success" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-full bg-gaming-primary/20 flex items-center justify-center">
              <Play className="w-5 h-5 text-gaming-primary" />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
