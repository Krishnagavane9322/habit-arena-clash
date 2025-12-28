import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X, Camera, Sparkles } from "lucide-react";

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { emoji: string; reflection: string }) => void;
  battleName: string;
}

const emojis = ["🔥", "💪", "🎯", "⚡", "🚀", "✨", "🏆", "💯", "🙌", "😤"];

export function CheckInModal({ isOpen, onClose, onSubmit, battleName }: CheckInModalProps) {
  const [selectedEmoji, setSelectedEmoji] = useState("");
  const [reflection, setReflection] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!selectedEmoji) return;
    
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    setShowSuccess(true);
    
    setTimeout(() => {
      onSubmit({ emoji: selectedEmoji, reflection });
      setShowSuccess(false);
      setSelectedEmoji("");
      setReflection("");
      setIsSubmitting(false);
      onClose();
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-md card-gaming p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {showSuccess ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center py-8"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 10, stiffness: 100 }}
                  className="text-6xl mb-4"
                >
                  🎉
                </motion.div>
                <h3 className="font-display text-2xl font-bold text-primary mb-2">
                  CHECK-IN COMPLETE!
                </h3>
                <div className="flex items-center justify-center gap-4 text-lg">
                  <span className="text-xp font-bold">+50 XP</span>
                  <span className="text-hp font-bold">HP Preserved</span>
                </div>
                <Sparkles className="w-8 h-8 text-xp mx-auto mt-4 animate-pulse" />
              </motion.div>
            ) : (
              <>
                <h2 className="font-display text-xl font-bold text-foreground mb-2">
                  Daily Check-In
                </h2>
                <p className="text-muted-foreground text-sm mb-6">{battleName}</p>

                {/* Emoji Selector */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-foreground mb-3">
                    How are you feeling?
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {emojis.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => setSelectedEmoji(emoji)}
                        className={`text-2xl p-3 rounded-lg transition-all duration-200 ${
                          selectedEmoji === emoji
                            ? "bg-primary/20 ring-2 ring-primary scale-110"
                            : "bg-muted hover:bg-muted/80"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reflection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Quick reflection (optional)
                  </label>
                  <textarea
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="What did you accomplish today?"
                    className="w-full h-24 px-4 py-3 bg-muted border-2 border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none"
                  />
                </div>

                {/* Photo Upload (UI only) */}
                <div className="mb-6">
                  <button className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:border-primary hover:text-primary transition-colors">
                    <Camera className="w-5 h-5" />
                    <span className="text-sm font-medium">Add photo (optional)</span>
                  </button>
                </div>

                {/* Submit */}
                <Button
                  onClick={handleSubmit}
                  disabled={!selectedEmoji || isSubmitting}
                  className="w-full"
                  size="lg"
                >
                  {isSubmitting ? "Submitting..." : "Complete Check-In"}
                </Button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
