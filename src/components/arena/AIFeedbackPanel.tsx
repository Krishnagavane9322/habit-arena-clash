import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ChevronDown, ChevronUp, Zap, AlertTriangle, Lightbulb, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { AIFeedback } from '@/data/arenaData';

interface AIFeedbackPanelProps {
  feedback: AIFeedback | null;
  isLoading?: boolean;
}

export function AIFeedbackPanel({ feedback, isLoading }: AIFeedbackPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const qualityColors = {
    poor: 'text-gaming-hp bg-gaming-hp/10',
    good: 'text-gaming-xp bg-gaming-xp/10',
    excellent: 'text-gaming-success bg-gaming-success/10'
  };

  if (isLoading) {
    return (
      <div className="gaming-card p-4">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-5 h-5 text-primary animate-pulse" />
          <span className="font-display font-semibold text-foreground">AI Analysis</span>
        </div>
        <div className="space-y-3">
          <div className="h-4 bg-muted rounded animate-pulse" />
          <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
          <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
        </div>
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="gaming-card p-4">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-5 h-5 text-muted-foreground" />
          <span className="font-display font-semibold text-foreground">AI Analysis</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Submit your code to receive AI-powered feedback
        </p>
      </div>
    );
  }

  return (
    <motion.div 
      className="gaming-card overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          <span className="font-display font-semibold text-foreground">AI Analysis</span>
          <Badge className={qualityColors[feedback.codeQuality]}>
            {feedback.codeQuality.charAt(0).toUpperCase() + feedback.codeQuality.slice(1)}
          </Badge>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-5 h-5 text-muted-foreground" />
        )}
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-border"
          >
            <div className="p-4 space-y-4">
              {/* Score */}
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Code Score</span>
                  <span className="text-foreground font-semibold">{feedback.score}/100</span>
                </div>
                <Progress value={feedback.score} className="h-2" />
              </div>

              {/* Complexity */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-4 h-4 text-gaming-xp" />
                    <span className="text-xs text-muted-foreground">Time</span>
                  </div>
                  <span className="font-mono text-sm text-foreground">{feedback.timeComplexity}</span>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="w-4 h-4 text-primary" />
                    <span className="text-xs text-muted-foreground">Space</span>
                  </div>
                  <span className="font-mono text-sm text-foreground">{feedback.spaceComplexity}</span>
                </div>
              </div>

              {/* Optimization Hints */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-gaming-xp" />
                  <span className="text-sm font-medium text-foreground">Optimization Hints</span>
                </div>
                <ul className="space-y-2">
                  {feedback.optimizationHints.map((hint, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-gaming-xp mt-1">•</span>
                      {hint}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Edge Case Warnings */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-gaming-hp" />
                  <span className="text-sm font-medium text-foreground">Edge Cases to Consider</span>
                </div>
                <ul className="space-y-2">
                  {feedback.edgeCaseWarnings.map((warning, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-gaming-hp mt-1">⚠</span>
                      {warning}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
