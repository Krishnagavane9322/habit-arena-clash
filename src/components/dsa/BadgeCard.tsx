import { motion } from 'framer-motion';
import { Lock, Share2 } from 'lucide-react';
import { DSABadge } from '@/data/dsaData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface BadgeCardProps {
  badge: DSABadge;
  onShare?: (badge: DSABadge) => void;
}

const categoryColors = {
  dsa: 'from-gaming-primary to-gaming-accent',
  puzzle: 'from-purple-500 to-pink-500',
  streak: 'from-orange-500 to-red-500',
  special: 'from-yellow-400 to-amber-600'
};

export function BadgeCard({ badge, onShare }: BadgeCardProps) {
  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    const shareText = `🎮 I just earned the "${badge.name}" badge on Habit Battle Arena! ${badge.description} 🏆\n\n#HabitBattle #DSA #Coding`;
    
    if (navigator.share) {
      navigator.share({
        title: `Badge Earned: ${badge.name}`,
        text: shareText,
        url: window.location.origin + '/profile'
      }).catch(() => {
        navigator.clipboard.writeText(shareText);
        toast.success('Badge info copied to clipboard!');
      });
    } else {
      navigator.clipboard.writeText(shareText);
      toast.success('Badge info copied to clipboard!');
    }
    
    onShare?.(badge);
  };

  return (
    <motion.div
      whileHover={badge.isUnlocked ? { scale: 1.05, y: -5 } : {}}
      className={cn(
        'relative rounded-xl p-4 text-center transition-all duration-300',
        badge.isUnlocked 
          ? 'bg-gradient-to-br ' + categoryColors[badge.category] + ' shadow-lg'
          : 'bg-muted/30 border border-border/50'
      )}
    >
      {!badge.isUnlocked && (
        <div className="absolute inset-0 bg-background/60 backdrop-blur-sm rounded-xl flex items-center justify-center z-10">
          <Lock className="w-8 h-8 text-muted-foreground" />
        </div>
      )}
      
      <div className="text-4xl mb-2">{badge.icon}</div>
      <h4 className={cn(
        'font-bold mb-1',
        badge.isUnlocked ? 'text-white' : 'text-muted-foreground'
      )}>
        {badge.name}
      </h4>
      <p className={cn(
        'text-xs mb-2',
        badge.isUnlocked ? 'text-white/80' : 'text-muted-foreground'
      )}>
        {badge.description}
      </p>
      <p className={cn(
        'text-xs',
        badge.isUnlocked ? 'text-white/60' : 'text-muted-foreground/60'
      )}>
        +{badge.xpBonus} XP Bonus
      </p>
      
      {badge.isUnlocked && (
        <Button
          size="sm"
          variant="ghost"
          onClick={handleShare}
          className="mt-2 text-white/90 hover:text-white hover:bg-white/20"
        >
          <Share2 className="w-4 h-4 mr-1" />
          Share
        </Button>
      )}
    </motion.div>
  );
}
