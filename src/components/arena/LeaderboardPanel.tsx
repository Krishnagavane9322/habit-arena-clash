import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Crown, TrendingUp, TrendingDown, Minus, ChevronUp, ChevronDown } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

export interface LeaderboardEntry {
  rank: number;
  previousRank: number;
  userId: string;
  username: string;
  avatar: string;
  level: number;
  totalXp: number;
  problemsSolved: number;
  battlesWon: number;
  winStreak: number;
  badges: string[];
  college?: string;
}

interface LeaderboardPanelProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  compact?: boolean;
  onTimeFilterChange?: (filter: 'weekly' | 'monthly' | 'all-time') => void;
  initialTimeFilter?: 'weekly' | 'monthly' | 'all-time';
}

export function LeaderboardPanel({ 
  entries, 
  currentUserId = 'user-1', 
  compact = false,
  onTimeFilterChange,
  initialTimeFilter = 'weekly'
}: LeaderboardPanelProps) {
  const [timeFilter, setTimeFilter] = useState<'weekly' | 'monthly' | 'all-time'>(initialTimeFilter);

  const handleTimeFilterChange = (newFilter: 'weekly' | 'monthly' | 'all-time') => {
    setTimeFilter(newFilter);
    onTimeFilterChange?.(newFilter);
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-gaming-xp" />;
      case 2:
        return <Medal className="w-5 h-5 text-muted-foreground" />;
      case 3:
        return <Medal className="w-5 h-5 text-primary" />;
      default:
        return <span className="text-muted-foreground font-mono">#{rank}</span>;
    }
  };

  const getRankChange = (current: number, previous: number) => {
    const diff = previous - current;
    if (diff > 0) {
      return (
        <span className="flex items-center text-gaming-success text-xs">
          <ChevronUp className="w-3 h-3" />
          {diff}
        </span>
      );
    } else if (diff < 0) {
      return (
        <span className="flex items-center text-gaming-hp text-xs">
          <ChevronDown className="w-3 h-3" />
          {Math.abs(diff)}
        </span>
      );
    }
    return <Minus className="w-3 h-3 text-muted-foreground" />;
  };

  const getRankBgClass = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-gaming-xp/20 to-gaming-xp/5 border-gaming-xp/30';
      case 2:
        return 'bg-gradient-to-r from-muted/40 to-muted/20 border-muted-foreground/30';
      case 3:
        return 'bg-gradient-to-r from-primary/20 to-primary/10 border-primary/30';
      default:
        return 'bg-card/50 border-border/50';
    }
  };

  // Mock filter data (in real app, would fetch based on timeFilter)
  const filteredEntries = entries;

  if (compact) {
    return (
      <div className="gaming-card p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-gaming-xp" />
            <h3 className="font-display font-bold text-foreground">Leaderboard</h3>
          </div>
          <Tabs value={timeFilter} onValueChange={(v) => handleTimeFilterChange(v as typeof timeFilter)}>
            <TabsList className="h-7 p-0.5">
              <TabsTrigger value="weekly" className="text-xs px-2 h-6">Week</TabsTrigger>
              <TabsTrigger value="monthly" className="text-xs px-2 h-6">Month</TabsTrigger>
              <TabsTrigger value="all-time" className="text-xs px-2 h-6">All</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="space-y-2">
          {filteredEntries.slice(0, 5).filter(Boolean).map((entry, index) => (
            <motion.div
              key={entry.userId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                "flex items-center gap-3 p-2 rounded-lg border",
                getRankBgClass(entry.rank),
                entry.userId === currentUserId && "ring-1 ring-primary"
              )}
            >
              <div className="w-8 flex justify-center">{getRankIcon(entry.rank)}</div>
              <Avatar className="h-7 w-7">
                <AvatarImage src={entry.avatar} />
                <AvatarFallback>{entry.username[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{entry.username}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gaming-xp">{entry.totalXp.toLocaleString()}</p>
              </div>
              {getRankChange(entry.rank, entry.previousRank)}
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="gaming-card p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gaming-xp/20">
            <Trophy className="w-6 h-6 text-gaming-xp" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-foreground">Global Leaderboard</h2>
            <p className="text-sm text-muted-foreground">Top DSA Arena performers</p>
          </div>
        </div>
        <Tabs value={timeFilter} onValueChange={(v) => handleTimeFilterChange(v as typeof timeFilter)}>
          <TabsList>
            <TabsTrigger value="weekly" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              This Week
            </TabsTrigger>
            <TabsTrigger value="monthly" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              This Month
            </TabsTrigger>
            <TabsTrigger value="all-time" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              All Time
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[1, 0, 2].map((rankIndex, index) => {
          const podiumEntry = filteredEntries[rankIndex];
          const heights = ['h-24', 'h-32', 'h-20'];
          const bgColors = [
            'from-muted/40 to-muted/20',
            'from-gaming-xp/30 to-gaming-xp/10',
            'from-primary/30 to-primary/10'
          ];
          
          if (!podiumEntry) {
            return (
              <div key={`empty-podium-${index}`} className="flex flex-col items-center opacity-20">
                <div className={cn("h-12 w-12 rounded-full border-2 border-dashed border-muted")} />
                <div className="h-4 w-12 bg-muted rounded mt-2" />
                <div className={cn(
                  "w-full mt-2 rounded-t-lg bg-gradient-to-t flex items-end justify-center pb-2",
                  heights[index],
                  'from-muted/20 to-transparent'
                )} />
              </div>
            );
          }
          
          return (
            <motion.div
              key={podiumEntry.userId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex flex-col items-center"
            >
              <Avatar className={cn("border-2", podiumEntry.rank === 1 ? "h-16 w-16 border-gaming-xp" : "h-12 w-12 border-muted")}>
                <AvatarImage src={podiumEntry.avatar} />
                <AvatarFallback>{podiumEntry.username[0]}</AvatarFallback>
              </Avatar>
              <p className="text-sm font-medium text-foreground mt-2 truncate max-w-full px-1 text-center">
                {podiumEntry.username}
              </p>
              <p className="text-xs text-gaming-xp font-semibold">
                {(podiumEntry.totalXp || 0).toLocaleString()} XP
              </p>
              <div className={cn(
                "w-full mt-2 rounded-t-lg bg-gradient-to-t flex items-end justify-center pb-2",
                heights[index],
                bgColors[index]
              )}>
                {getRankIcon(podiumEntry.rank)}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full Leaderboard Table */}
      <div className="space-y-2">
        <div className="grid grid-cols-12 gap-2 px-4 py-2 text-xs text-muted-foreground uppercase tracking-wider">
          <div className="col-span-1">Rank</div>
          <div className="col-span-4">Player</div>
          <div className="col-span-2 text-center">Level</div>
          <div className="col-span-2 text-center">Problems</div>
          <div className="col-span-2 text-right">XP</div>
          <div className="col-span-1 text-center">Δ</div>
        </div>
        
        {filteredEntries.filter(Boolean).map((entry, index) => (
          <motion.div
            key={entry.userId}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.03 }}
            className={cn(
              "grid grid-cols-12 gap-2 items-center px-4 py-3 rounded-lg border transition-all hover:bg-accent/50",
              getRankBgClass(entry.rank),
              entry.userId === currentUserId && "ring-2 ring-primary shadow-lg shadow-primary/20"
            )}
          >
            <div className="col-span-1 flex justify-center">
              {getRankIcon(entry.rank)}
            </div>
            <div className="col-span-4 flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={entry.avatar} />
                <AvatarFallback>{entry.username[0]}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="font-medium text-foreground truncate">{entry.username}</p>
                {entry.college && (
                  <p className="text-xs text-muted-foreground truncate">{entry.college}</p>
                )}
              </div>
            </div>
            <div className="col-span-2 text-center">
              <Badge variant="outline" className="bg-primary/10 border-primary/30">
                Lv.{entry.level}
              </Badge>
            </div>
            <div className="col-span-2 text-center text-muted-foreground">
              {entry.problemsSolved}
            </div>
            <div className="col-span-2 text-right">
              <span className="font-bold text-gaming-xp">{entry.totalXp.toLocaleString()}</span>
            </div>
            <div className="col-span-1 flex justify-center">
              {getRankChange(entry.rank, entry.previousRank)}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
