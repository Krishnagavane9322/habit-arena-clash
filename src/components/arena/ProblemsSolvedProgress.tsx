import { motion } from 'framer-motion';
import { CheckCircle, Target, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProblemsSolvedProgressProps {
  totalProblems: number;
  solvedProblems: number;
  easySolved?: number;
  mediumSolved?: number;
  hardSolved?: number;
}

export function ProblemsSolvedProgress({ 
  totalProblems, 
  solvedProblems,
  easySolved = 0,
  mediumSolved = 0,
  hardSolved = 0
}: ProblemsSolvedProgressProps) {
  const progress = totalProblems > 0 ? (solvedProblems / totalProblems) * 100 : 0;
  const remaining = totalProblems - solvedProblems;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="gaming-card p-6 bg-gradient-to-br from-card to-card/50"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gaming-success/20">
            <CheckCircle className="w-6 h-6 text-gaming-success" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-foreground">Problems Solved</h3>
            <p className="text-sm text-muted-foreground">Track your progress</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-gaming-success">{solvedProblems}</p>
          <p className="text-sm text-muted-foreground">of {totalProblems}</p>
        </div>
      </div>

      {/* Main Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Overall Progress</span>
          <span className="text-foreground font-semibold">{Math.round(progress)}%</span>
        </div>
        <div className="h-4 bg-muted rounded-full overflow-hidden relative shadow-lg">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="h-full relative"
            style={{
              background: 'linear-gradient(90deg, rgb(255, 0, 0) 0%, rgb(255, 154, 0) 10%, rgb(208, 222, 33) 20%, rgb(79, 220, 74) 30%, rgb(63, 218, 216) 40%, rgb(47, 201, 226) 50%, rgb(28, 127, 238) 60%, rgb(95, 21, 242) 70%, rgb(186, 12, 248) 80%, rgb(251, 7, 217) 90%, rgb(255, 0, 0) 100%)'
            }}
          >
            {/* Animated shimmer effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          </motion.div>
        </div>
        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
          <Target className="w-3 h-3" />
          {remaining} problems remaining
        </p>
      </div>

      {/* Difficulty Breakdown */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
          <Zap className="w-4 h-4 text-gaming-xp" />
          By Difficulty
        </h4>
        
        {/* Easy */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium" style={{ color: 'rgb(79, 220, 74)' }}>Easy</span>
            <span className="text-muted-foreground">{easySolved} solved</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden shadow">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${easySolved > 0 ? Math.min((easySolved / totalProblems) * 100, 100) : 0}%` }}
              transition={{ duration: 1, delay: 0.2 }}
              className="h-full"
              style={{ background: 'linear-gradient(90deg, rgb(79, 220, 74), rgb(63, 218, 216))' }}
            />
          </div>
        </div>

        {/* Medium */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium" style={{ color: 'rgb(255, 154, 0)' }}>Medium</span>
            <span className="text-muted-foreground">{mediumSolved} solved</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden shadow">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${mediumSolved > 0 ? Math.min((mediumSolved / totalProblems) * 100, 100) : 0}%` }}
              transition={{ duration: 1, delay: 0.4 }}
              className="h-full"
              style={{ background: 'linear-gradient(90deg, rgb(255, 154, 0), rgb(208, 222, 33))' }}
            />
          </div>
        </div>

        {/* Hard */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium" style={{ color: 'rgb(255, 0, 0)' }}>Hard</span>
            <span className="text-muted-foreground">{hardSolved} solved</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden shadow">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${hardSolved > 0 ? Math.min((hardSolved / totalProblems) * 100, 100) : 0}%` }}
              transition={{ duration: 1, delay: 0.6 }}
              className="h-full"
              style={{ background: 'linear-gradient(90deg, rgb(255, 0, 0), rgb(186, 12, 248))' }}
            />
          </div>
        </div>
      </div>

      {/* Motivational Message */}
      {progress < 100 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-6 p-3 rounded-lg bg-primary/10 border border-primary/20"
        >
          <p className="text-sm text-primary font-medium">
            {progress === 0 && "🚀 Start your journey! Solve your first problem."}
            {progress > 0 && progress < 25 && "💪 Great start! Keep the momentum going!"}
            {progress >= 25 && progress < 50 && "🔥 You're on fire! Halfway there!"}
            {progress >= 50 && progress < 75 && "⭐ Amazing progress! Don't stop now!"}
            {progress >= 75 && progress < 100 && "🏆 Almost there! You're a DSA champion!"}
          </p>
        </motion.div>
      )}

      {progress === 100 && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mt-6 p-4 rounded-lg bg-gradient-to-r from-gaming-success/20 to-gaming-xp/20 border border-gaming-success/30"
        >
          <p className="text-center text-gaming-success font-bold text-lg">
            🎉 Congratulations! All problems solved! 🎉
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
