import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, Share2, Trophy } from 'lucide-react';
import { Puzzle } from '@/data/dsaData';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Confetti from '@/components/effects/Confetti';

interface PuzzleModalProps {
  puzzle: Puzzle | null;
  onClose: () => void;
  onSolve: (puzzle: Puzzle) => void;
}

export function PuzzleModal({ puzzle, onClose, onSolve }: PuzzleModalProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  if (!puzzle) return null;

  const handleSubmit = () => {
    if (!selectedAnswer) {
      toast.error('Please select an answer');
      return;
    }

    const correct = selectedAnswer === puzzle.answer;
    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      setShowConfetti(true);
      onSolve(puzzle);
      toast.success(`🎉 Correct! +${puzzle.xpReward} XP`);
      setTimeout(() => setShowConfetti(false), 3000);
    } else {
      toast.error('Incorrect! Try again.');
    }
  };

  const handleShare = () => {
    const shareText = `🧩 Solved the "${puzzle.title}" puzzle on Habit Battle Arena!\n\n📊 Earned: +${puzzle.xpReward} XP\n🏷️ Category: ${puzzle.category}\n\n#Puzzles #Logic #HabitBattle`;
    
    if (navigator.share) {
      navigator.share({
        title: `Puzzle Solved: ${puzzle.title}`,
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
          className="gaming-card w-full max-w-lg overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🧩</span>
              <h2 className="text-xl font-bold text-foreground">{puzzle.title}</h2>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Content */}
          <div className="p-6 space-y-6">
            <p className="text-muted-foreground">{puzzle.description}</p>
            
            <div className="bg-muted/30 rounded-lg p-4">
              <h4 className="font-semibold text-foreground mb-2">Question:</h4>
              <p className="text-lg text-foreground">{puzzle.question}</p>
            </div>
            
            {puzzle.options && (
              <div className="space-y-3">
                {puzzle.options.map((option, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => !showResult && setSelectedAnswer(option)}
                    disabled={showResult}
                    className={cn(
                      'w-full p-4 rounded-lg border-2 text-left transition-all',
                      selectedAnswer === option 
                        ? showResult
                          ? option === puzzle.answer
                            ? 'border-gaming-success bg-gaming-success/20'
                            : 'border-gaming-hp bg-gaming-hp/20'
                          : 'border-gaming-primary bg-gaming-primary/10'
                        : 'border-border hover:border-muted-foreground',
                      showResult && option === puzzle.answer && 'border-gaming-success bg-gaming-success/20'
                    )}
                  >
                    <span className="font-medium">{String.fromCharCode(65 + i)}. {option}</span>
                  </motion.button>
                ))}
              </div>
            )}
            
            {showResult && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  'p-4 rounded-lg border',
                  isCorrect 
                    ? 'bg-gaming-success/10 border-gaming-success/30'
                    : 'bg-gaming-hp/10 border-gaming-hp/30'
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  {isCorrect ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-gaming-success" />
                      <span className="font-bold text-gaming-success">Correct!</span>
                    </>
                  ) : (
                    <>
                      <X className="w-5 h-5 text-gaming-hp" />
                      <span className="font-bold text-gaming-hp">Incorrect</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{puzzle.explanation}</p>
              </motion.div>
            )}
            
            <div className="flex items-center gap-2 text-sm">
              <Trophy className="w-4 h-4 text-gaming-xp" />
              <span className="text-gaming-xp font-semibold">+{puzzle.xpReward} XP on completion</span>
            </div>
          </div>
          
          {/* Footer */}
          <div className="flex items-center justify-between p-4 border-t border-border bg-muted/20">
            {showResult && isCorrect ? (
              <Button
                onClick={handleShare}
                variant="outline"
                className="border-gaming-primary/50 text-gaming-primary hover:bg-gaming-primary/10"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share Achievement
              </Button>
            ) : (
              <div />
            )}
            
            {!showResult ? (
              <Button
                onClick={handleSubmit}
                className="bg-gaming-primary hover:bg-gaming-primary/90"
              >
                Submit Answer
              </Button>
            ) : (
              <Button onClick={onClose} variant="outline">
                Close
              </Button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
