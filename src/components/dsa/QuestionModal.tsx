import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, CheckCircle, Lightbulb, Share2, Copy, ExternalLink } from 'lucide-react';
import { DSAQuestion } from '@/data/dsaData';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Confetti from '@/components/effects/Confetti';

interface QuestionModalProps {
  question: DSAQuestion | null;
  onClose: () => void;
  onSolve: (question: DSAQuestion) => void;
}

export function QuestionModal({ question, onClose, onSolve }: QuestionModalProps) {
  const [code, setCode] = useState(question?.starterCode || '');
  const [showHints, setShowHints] = useState(false);
  const [isSolved, setIsSolved] = useState(question?.isSolved || false);
  const [showConfetti, setShowConfetti] = useState(false);

  if (!question) return null;

  const handleRunCode = () => {
    // Mock code execution
    toast.info('Running code...');
    setTimeout(() => {
      if (!isSolved) {
        setIsSolved(true);
        setShowConfetti(true);
        onSolve(question);
        toast.success(`🎉 Solved! +${question.xpReward} XP, +${question.bpReward} BP`);
        setTimeout(() => setShowConfetti(false), 3000);
      } else {
        toast.success('All test cases passed!');
      }
    }, 1500);
  };

  const handleShare = () => {
    const shareText = `🚀 Just solved "${question.title}" (${question.difficulty}) on Habit Battle Arena!\n\n📊 Earned: +${question.xpReward} XP, +${question.bpReward} BP\n🏷️ Category: ${question.category}\n\n#DSA #Coding #HabitBattle`;
    
    if (navigator.share) {
      navigator.share({
        title: `Solved: ${question.title}`,
        text: shareText,
        url: window.location.origin + '/dsa'
      }).catch(() => {
        navigator.clipboard.writeText(shareText);
        toast.success('Progress copied to clipboard!');
      });
    } else {
      navigator.clipboard.writeText(shareText);
      toast.success('Progress copied to clipboard!');
    }
  };

  const handleCopyPortfolioLink = () => {
    const portfolioLink = `${window.location.origin}/profile?solved=${question.id}`;
    navigator.clipboard.writeText(portfolioLink);
    toast.success('Portfolio link copied!');
  };

  const difficultyConfig = {
    easy: 'bg-gaming-success/20 text-gaming-success',
    medium: 'bg-gaming-xp/20 text-gaming-xp',
    hard: 'bg-gaming-hp/20 text-gaming-hp'
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        {showConfetti && <Confetti />}
        
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="gaming-card w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <span className={cn(
                'px-3 py-1 rounded-full text-sm font-bold',
                difficultyConfig[question.difficulty]
              )}>
                {question.difficulty.toUpperCase()}
              </span>
              <h2 className="text-xl font-bold text-foreground">{question.title}</h2>
              {isSolved && <CheckCircle className="w-5 h-5 text-gaming-success" />}
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Content */}
          <div className="flex-1 overflow-auto p-4 space-y-4">
            <div className="prose prose-invert max-w-none">
              <p className="text-muted-foreground">{question.description}</p>
              
              <div className="mt-4">
                <h4 className="text-foreground font-semibold mb-2">Examples:</h4>
                {question.examples.map((example, i) => (
                  <div key={i} className="bg-muted/30 rounded-lg p-3 mb-2 font-mono text-sm">
                    <p><span className="text-gaming-primary">Input:</span> {example.input}</p>
                    <p><span className="text-gaming-success">Output:</span> {example.output}</p>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Hints */}
            <div>
              <button
                onClick={() => setShowHints(!showHints)}
                className="flex items-center gap-2 text-gaming-xp hover:text-gaming-xp/80 transition-colors"
              >
                <Lightbulb className="w-4 h-4" />
                <span className="text-sm font-medium">{showHints ? 'Hide' : 'Show'} Hints</span>
              </button>
              
              <AnimatePresence>
                {showHints && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-2 space-y-2"
                  >
                    {question.hints.map((hint, i) => (
                      <div key={i} className="bg-gaming-xp/10 border border-gaming-xp/20 rounded-lg p-3 text-sm">
                        💡 {hint}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {/* Code Editor */}
            <div>
              <h4 className="text-foreground font-semibold mb-2">Your Solution:</h4>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-48 bg-background border border-border rounded-lg p-4 font-mono text-sm text-foreground resize-none focus:outline-none focus:border-gaming-primary"
                placeholder="Write your code here..."
              />
            </div>
            
            {/* Rewards */}
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gaming-xp font-semibold">+{question.xpReward} XP</span>
              <span className="text-gaming-accent font-semibold">+{question.bpReward} BP</span>
            </div>
          </div>
          
          {/* Footer */}
          <div className="flex items-center justify-between p-4 border-t border-border bg-muted/20">
            <div className="flex items-center gap-2">
              <Button
                onClick={handleShare}
                variant="outline"
                size="sm"
                className="border-gaming-primary/50 text-gaming-primary hover:bg-gaming-primary/10"
              >
                <Share2 className="w-4 h-4 mr-1" />
                Share Progress
              </Button>
              <Button
                onClick={handleCopyPortfolioLink}
                variant="outline"
                size="sm"
              >
                <ExternalLink className="w-4 h-4 mr-1" />
                Portfolio Link
              </Button>
            </div>
            
            <Button
              onClick={handleRunCode}
              className="bg-gaming-primary hover:bg-gaming-primary/90"
            >
              <Play className="w-4 h-4 mr-2" />
              Run Code
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
