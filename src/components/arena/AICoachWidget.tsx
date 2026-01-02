import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Sparkles, TrendingUp, Target, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AICoachWidgetProps {
  isVisible?: boolean;
  onClose?: () => void;
}

const motivationalMessages = [
  {
    icon: Sparkles,
    title: "You're on fire!",
    message: "12-day streak! Keep solving to maintain your momentum.",
    type: 'streak'
  },
  {
    icon: TrendingUp,
    title: "Skill Building",
    message: "Try medium difficulty problems to level up faster.",
    type: 'tip'
  },
  {
    icon: Target,
    title: "Daily Goal",
    message: "Solve 2 more problems to complete today's target.",
    type: 'goal'
  },
  {
    icon: Flame,
    title: "Hot Topic",
    message: "Dynamic Programming is trending. Give it a shot!",
    type: 'trending'
  }
];

const personalizedTips = [
  "You excel at Array problems! Try more Two Pointer challenges.",
  "Consistency is key. Set a daily reminder to solve at least one problem.",
  "Review your failed attempts - they're learning opportunities!",
  "Join a 1v1 battle to test your speed under pressure.",
  "The best time to solve hard problems is when you're well-rested."
];

export function AICoachWidget({ isVisible = true, onClose }: AICoachWidgetProps) {
  const [currentMessage, setCurrentMessage] = useState(0);
  const [currentTip, setCurrentTip] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % motivationalMessages.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % personalizedTips.length);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  if (!isVisible) return null;

  const message = motivationalMessages[currentMessage];
  const MessageIcon = message.icon;

  const typeColors = {
    streak: 'from-gaming-xp/20 to-orange-500/20 border-gaming-xp/30',
    tip: 'from-primary/20 to-purple-500/20 border-primary/30',
    goal: 'from-gaming-success/20 to-green-500/20 border-gaming-success/30',
    trending: 'from-gaming-hp/20 to-red-500/20 border-gaming-hp/30'
  };

  if (isMinimized) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="fixed bottom-4 right-4 z-50"
      >
        <Button
          variant="gaming"
          size="icon"
          className="rounded-full w-14 h-14 shadow-lg"
          onClick={() => setIsMinimized(false)}
        >
          <Bot className="w-6 h-6" />
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="gaming-card p-4 w-full max-w-sm"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/20">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-foreground text-sm">AI Coach</h3>
            <p className="text-xs text-muted-foreground">Your personal guide</p>
          </div>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setIsMinimized(true)}
          >
            <span className="text-lg">−</span>
          </Button>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onClose}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Motivational Message */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentMessage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={cn(
            "p-3 rounded-lg bg-gradient-to-br border mb-4",
            typeColors[message.type as keyof typeof typeColors]
          )}
        >
          <div className="flex items-start gap-3">
            <MessageIcon className="w-5 h-5 text-foreground mt-0.5" />
            <div>
              <h4 className="font-medium text-foreground text-sm mb-1">{message.title}</h4>
              <p className="text-xs text-muted-foreground">{message.message}</p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Personalized Tip */}
      <div className="border-t border-border pt-3">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-xs font-medium text-muted-foreground">Personal Insight</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={currentTip}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-sm text-foreground"
          >
            {personalizedTips[currentTip]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Progress Dots */}
      <div className="flex justify-center gap-1 mt-4">
        {motivationalMessages.map((_, index) => (
          <div
            key={index}
            className={cn(
              "w-1.5 h-1.5 rounded-full transition-colors",
              index === currentMessage ? "bg-primary" : "bg-muted"
            )}
          />
        ))}
      </div>
    </motion.div>
  );
}
