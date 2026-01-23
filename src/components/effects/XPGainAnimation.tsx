import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Star } from 'lucide-react';
import Confetti from './Confetti';

interface XPGainAnimationProps {
  xp: number;
  show: boolean;
  onComplete?: () => void;
}

export default function XPGainAnimation({ xp, show, onComplete }: XPGainAnimationProps) {
  const [visible, setVisible] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (show) {
      setVisible(true);
      setShowConfetti(true);
      
      const timer = setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <>
      {showConfetti && <Confetti />}
      
      <AnimatePresence>
        {visible && (
          <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
            {/* Dark overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            
            {/* XP Badge */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ 
                scale: [0, 1.2, 1],
                rotate: [180, 0, 0],
              }}
              exit={{ 
                scale: 0,
                opacity: 0,
                y: -100,
              }}
              transition={{ 
                duration: 0.6,
                ease: 'backOut',
              }}
              className="relative"
            >
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gaming-xp/30 blur-3xl rounded-full scale-150" />
              
              {/* Main badge */}
              <div className="relative bg-gradient-to-br from-gaming-xp via-amber-400 to-gaming-xp rounded-2xl p-8 shadow-2xl border-2 border-gaming-xp/50">
                <div className="flex flex-col items-center gap-3">
                  {/* Stars */}
                  <div className="flex gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    >
                      <Star className="w-6 h-6 text-white fill-white" />
                    </motion.div>
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    >
                      <Sparkles className="w-8 h-8 text-white fill-white" />
                    </motion.div>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    >
                      <Star className="w-6 h-6 text-white fill-white" />
                    </motion.div>
                  </div>
                  
                  {/* XP Amount */}
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-center"
                  >
                    <p className="text-sm font-semibold text-white/80 uppercase tracking-wider">
                      XP Earned
                    </p>
                    <motion.p
                      initial={{ scale: 0.5 }}
                      animate={{ scale: [0.5, 1.1, 1] }}
                      transition={{ delay: 0.4, duration: 0.4 }}
                      className="text-5xl font-display font-bold text-white drop-shadow-lg"
                    >
                      +{xp}
                    </motion.p>
                  </motion.div>
                  
                  {/* Success message */}
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-white/90 font-medium text-lg"
                  >
                    Problem Solved! 🎉
                  </motion.p>
                </div>
              </div>
              
              {/* Floating particles */}
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0],
                    x: Math.cos(i * 60 * Math.PI / 180) * 100,
                    y: Math.sin(i * 60 * Math.PI / 180) * 100,
                  }}
                  transition={{
                    duration: 1.5,
                    delay: 0.3 + i * 0.1,
                    ease: 'easeOut',
                  }}
                  className="absolute top-1/2 left-1/2 w-3 h-3 bg-gaming-xp rounded-full"
                />
              ))}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
