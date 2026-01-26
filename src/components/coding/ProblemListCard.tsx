import { motion } from 'framer-motion';
import { ArrowRight, Zap, Clock, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CodingProblem } from '@/data/codingData';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ProblemListCardProps {
  problem: CodingProblem;
  index: number;
  isSolved?: boolean;
}

const difficultyConfig = {
  Easy: {
    color: 'text-gaming-success',
    bg: 'bg-gaming-success/10',
    border: 'border-gaming-success/30',
  },
  Medium: {
    color: 'text-gaming-xp',
    bg: 'bg-gaming-xp/10',
    border: 'border-gaming-xp/30',
  },
  Hard: {
    color: 'text-gaming-hp',
    bg: 'bg-gaming-hp/10',
    border: 'border-gaming-hp/30',
  },
};

export function ProblemListCard({ problem, index, isSolved = false }: ProblemListCardProps) {
  // Normalize difficulty to Title Case (e.g., 'easy' -> 'Easy')
  const difficulty = problem.difficulty 
    ? problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1).toLowerCase() 
    : 'Easy';
    
  const config = difficultyConfig[difficulty as keyof typeof difficultyConfig] || difficultyConfig.Easy;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ x: 5 }}
      className="group"
    >
      <div className={cn(
        'relative bg-card rounded-xl border border-border p-4 hover:border-primary/50 transition-all duration-300',
        isSolved && 'border-gaming-success/30 bg-gaming-success/5'
      )}>
        <div className="flex items-center justify-between">
          {/* Left side - problem info */}
          <div className="flex items-center gap-4 flex-1">
            {/* Status indicator */}
            <div className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center',
              isSolved ? 'bg-gaming-success/20' : 'bg-muted'
            )}>
              {isSolved ? (
                <CheckCircle className="w-5 h-5 text-gaming-success" />
              ) : (
                <span className="text-muted-foreground font-mono text-sm">
                  {String(index + 1).padStart(2, '0')}
                </span>
              )}
            </div>
            
            {/* Title and topic */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                {problem.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                {problem.topic}
              </p>
            </div>
          </div>
          
          {/* Right side - badges and button */}
          <div className="flex items-center gap-3">
            {/* Difficulty badge */}
            <Badge 
              variant="outline" 
              className={cn('hidden sm:flex', config.color, config.bg, config.border)}
            >
              {problem.difficulty}
            </Badge>
            
            {/* XP reward */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gaming-xp/10 text-gaming-xp text-xs font-medium">
              <Zap className="w-3.5 h-3.5" />
              {problem.xp} XP
            </div>
            
            {/* Solve button */}
            <Link to={`/coding/problem/${problem._id || problem.id}`}>
              <Button 
                size="sm" 
                variant={isSolved ? 'outline' : 'default'}
                className="gap-1.5"
              >
                {isSolved ? 'Review' : 'Solve'}
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Mobile difficulty badge */}
        <div className="sm:hidden mt-3 flex items-center gap-2">
          <Badge 
            variant="outline" 
            className={cn('text-xs', config.color, config.bg, config.border)}
          >
            {problem.difficulty}
          </Badge>
          <div className="flex items-center gap-1 text-gaming-xp text-xs">
            <Zap className="w-3 h-3" />
            {problem.xp} XP
          </div>
        </div>
      </div>
    </motion.div>
  );
}
