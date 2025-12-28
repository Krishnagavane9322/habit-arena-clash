import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  rotation: number;
}

export default function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const colors = [
      "hsl(153, 100%, 50%)", // primary green
      "hsl(270, 100%, 65%)", // secondary purple
      "hsl(45, 100%, 55%)",  // xp gold
      "hsl(25, 100%, 55%)",  // streak orange
    ];

    const newPieces: ConfettiPiece[] = [];
    for (let i = 0; i < 50; i++) {
      newPieces.push({
        id: i,
        x: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 2,
        rotation: Math.random() * 360,
      });
    }
    setPieces(newPieces);

    // Clear confetti after animation
    const timer = setTimeout(() => setPieces([]), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {pieces.map((piece) => (
          <motion.div
            key={piece.id}
            initial={{ 
              y: -20, 
              x: `${piece.x}vw`,
              rotate: piece.rotation,
              opacity: 1 
            }}
            animate={{ 
              y: "110vh",
              rotate: piece.rotation + 720,
              opacity: 0
            }}
            transition={{ 
              duration: 3 + Math.random() * 2,
              delay: piece.delay,
              ease: "linear"
            }}
            className="absolute w-3 h-3 rounded-sm"
            style={{ backgroundColor: piece.color }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
