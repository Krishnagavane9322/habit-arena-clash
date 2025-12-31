import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Twitter, Linkedin, Share2, Link, Trophy, Zap, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { UserDSAStats } from '@/data/dsaData';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: UserDSAStats;
  username: string;
}

export function ShareModal({ isOpen, onClose, stats, username }: ShareModalProps) {
  const portfolioUrl = `${window.location.origin}/profile/${username}`;
  
  const shareTexts = {
    xp: `🎮 I've earned ${stats.totalXp.toLocaleString()} XP solving DSA problems on Habit Battle Arena!\n\n📊 Stats:\n• ${stats.totalSolved} problems solved\n• ${stats.currentStreak} day streak\n• Rank: ${stats.rank}\n\nJoin the battle! ${portfolioUrl}\n\n#DSA #Coding #HabitBattle`,
    bp: `🏆 I've earned ${stats.totalBp.toLocaleString()} Battle Points on Habit Battle Arena!\n\n📊 Stats:\n• Easy: ${stats.easySolved}\n• Medium: ${stats.mediumSolved}\n• Hard: ${stats.hardSolved}\n\nJoin me! ${portfolioUrl}\n\n#DSA #Coding #HabitBattle`,
    portfolio: `🚀 Check out my coding journey on Habit Battle Arena!\n\n📊 Progress:\n• ${stats.totalSolved} problems solved\n• ${stats.puzzlesSolved} puzzles completed\n• ${stats.longestStreak} day best streak\n\nProfile: ${portfolioUrl}\n\n#DSA #Developer #HabitBattle`
  };

  const handleCopy = (type: 'xp' | 'bp' | 'portfolio') => {
    navigator.clipboard.writeText(shareTexts[type]);
    toast.success('Copied to clipboard!');
  };

  const handleSocialShare = (platform: 'twitter' | 'linkedin', type: 'xp' | 'bp' | 'portfolio') => {
    const text = encodeURIComponent(shareTexts[type]);
    const url = encodeURIComponent(portfolioUrl);
    
    let shareUrl = '';
    if (platform === 'twitter') {
      shareUrl = `https://twitter.com/intent/tweet?text=${text}`;
    } else {
      shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    }
    
    window.open(shareUrl, '_blank', 'width=600,height=400');
  };

  const handleNativeShare = (type: 'xp' | 'bp' | 'portfolio') => {
    if (navigator.share) {
      navigator.share({
        title: 'Habit Battle Arena - My Progress',
        text: shareTexts[type],
        url: portfolioUrl
      }).catch(() => {
        handleCopy(type);
      });
    } else {
      handleCopy(type);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="gaming-card w-full max-w-md overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-gaming-primary" />
              <h2 className="text-xl font-bold text-foreground">Share Your Progress</h2>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Content */}
          <div className="p-4 space-y-4">
            {/* Share XP */}
            <div className="gaming-card p-4 border-gaming-xp/30">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-gaming-xp/20 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-gaming-xp" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Share XP Progress</h4>
                  <p className="text-sm text-muted-foreground">{stats.totalXp.toLocaleString()} XP earned</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleNativeShare('xp')}>
                  <Share2 className="w-4 h-4 mr-1" /> Share
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleCopy('xp')}>
                  <Copy className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleSocialShare('twitter', 'xp')}>
                  <Twitter className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleSocialShare('linkedin', 'xp')}>
                  <Linkedin className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            {/* Share BP */}
            <div className="gaming-card p-4 border-gaming-accent/30">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-gaming-accent/20 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-gaming-accent" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Share Battle Points</h4>
                  <p className="text-sm text-muted-foreground">{stats.totalBp.toLocaleString()} BP earned</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleNativeShare('bp')}>
                  <Share2 className="w-4 h-4 mr-1" /> Share
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleCopy('bp')}>
                  <Copy className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleSocialShare('twitter', 'bp')}>
                  <Twitter className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleSocialShare('linkedin', 'bp')}>
                  <Linkedin className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            {/* Share Portfolio */}
            <div className="gaming-card p-4 border-gaming-primary/30">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-gaming-primary/20 flex items-center justify-center">
                  <Target className="w-5 h-5 text-gaming-primary" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Share Portfolio</h4>
                  <p className="text-sm text-muted-foreground">Your complete coding profile</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleNativeShare('portfolio')}>
                  <Share2 className="w-4 h-4 mr-1" /> Share
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleCopy('portfolio')}>
                  <Copy className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleSocialShare('twitter', 'portfolio')}>
                  <Twitter className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleSocialShare('linkedin', 'portfolio')}>
                  <Linkedin className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            {/* Portfolio Link */}
            <div className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
              <Link className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground flex-1 truncate">{portfolioUrl}</span>
              <Button 
                size="sm" 
                variant="ghost"
                onClick={() => {
                  navigator.clipboard.writeText(portfolioUrl);
                  toast.success('Portfolio link copied!');
                }}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
