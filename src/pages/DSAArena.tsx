import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Trophy, Swords, Code, Filter, Search, Plus } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProblemCard } from '@/components/arena/ProblemCard';
import { BattleTypeCard } from '@/components/arena/BattleTypeCard';
import { BattleCard } from '@/components/battle/BattleCard';
import { LevelProgressBar } from '@/components/arena/LevelProgressBar';
import { AICoachWidget } from '@/components/arena/AICoachWidget';
import { LeaderboardPanel } from '@/components/arena/LeaderboardPanel';
import { ProblemsSolvedProgress } from '@/components/arena/ProblemsSolvedProgress';
import { IDEModal } from '@/components/ide/IDEModal';
import { useAuthStore } from '@/stores/authStore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

// Leaderboard Tab Component
function LeaderboardTab({ userId }: { userId?: string }) {
  const [timeFilter, setTimeFilter] = useState<'weekly' | 'monthly' | 'all-time'>('weekly');
  
  const { data: leaderboardData, isLoading } = useQuery({
    queryKey: ['dsa-leaderboard', timeFilter],
    queryFn: async () => {
      const res = await api.get(`/leaderboard?timeframe=${timeFilter}`);
      return res.data.leaderboard || [];
    }
  });

  if (isLoading) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Loading leaderboard...</p>
      </div>
    );
  }

  if (!leaderboardData || leaderboardData.length === 0) {
    return (
      <div className="text-center py-16 card-gaming">
        <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-display text-xl font-bold text-foreground mb-2">
          No Data Yet
        </h3>
        <p className="text-muted-foreground mb-6">
          Start solving problems to appear on the leaderboard!
        </p>
      </div>
    );
  }

  return (
    <LeaderboardPanel 
      entries={leaderboardData} 
      currentUserId={userId} 
      initialTimeFilter={timeFilter}
      onTimeFilterChange={setTimeFilter}
    />
  );
}


export default function DSAArena() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('daily');
  const [difficulty, setDifficulty] = useState('all');
  const [topic, setTopic] = useState('All Topics');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState<any | null>(null);

  // Fetch all problems
  const { data: problemsData = [], isLoading } = useQuery({
    queryKey: ['dsa-problems', difficulty, topic, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (difficulty !== 'all') params.append('difficulty', difficulty);
      if (topic !== 'All Topics') params.append('category', topic);
      if (searchQuery) params.append('search', searchQuery);
      
      const res = await api.get(`/dsa/problems?${params.toString()}`);
      return res.data.problems || [];
    },
    enabled: !!user
  });

  // Fetch daily challenge
  const { data: dailyChallengeData } = useQuery({
    queryKey: ['daily-challenge'],
    queryFn: async () => {
      const res = await api.get('/dsa/daily-challenge');
      return res.data.problem;
    },
    enabled: !!user
  });

  // Fetch battles
  const { data: battlesData = [], isLoading: isBattlesLoading } = useQuery({
    queryKey: ['dsa-battles'],
    queryFn: async () => {
      const res = await api.get('/battles/all');
      // Filter to show only DSA/Coding battles
      const allBattles = res.data || [];
      return allBattles.filter((battle: any) => 
        battle.category === 'dsa' || battle.category === 'coding'
      );
    },
    enabled: !!user
  });

  const dailyChallenge = dailyChallengeData;
  
  // Backend already returns isSolved flag, so we can use problemsData directly
  const arenaProblems = problemsData;
  
  const filteredProblems = arenaProblems;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          <div className="flex-1">
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-display font-bold mb-4"
            >
              <span className="text-primary">DSA</span> Arena
            </motion.h1>
            <p className="text-muted-foreground text-lg mb-6">
              Master algorithms through battles. Compete, solve, and level up.
            </p>
            <LevelProgressBar currentXp={user?.xp || 0} compact />
          </div>
          
          {/* AI Coach Widget */}
          <div className="lg:w-80">
            <AICoachWidget />
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-card border border-border p-1">
            <TabsTrigger value="daily" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Flame className="w-4 h-4 mr-2" />
              Daily Challenge
            </TabsTrigger>
            <TabsTrigger value="battles" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Swords className="w-4 h-4 mr-2" />
              Battles
            </TabsTrigger>
            <TabsTrigger value="practice" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Code className="w-4 h-4 mr-2" />
              Practice
            </TabsTrigger>
            <TabsTrigger value="leaderboard" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Trophy className="w-4 h-4 mr-2" />
              Leaderboard
            </TabsTrigger>
          </TabsList>

          {/* Daily Challenge */}
          <TabsContent value="daily">
            {dailyChallenge && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="gaming-card p-6 bg-gradient-to-br from-gaming-xp/10 to-primary/10 border-gaming-xp/30"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Flame className="w-6 h-6 text-gaming-xp animate-pulse" />
                  <h2 className="font-display text-2xl font-bold text-foreground">Today's Challenge</h2>
                  <Badge className="bg-gaming-xp text-background ml-2">+2x XP</Badge>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">{dailyChallenge.title}</h3>
                    <Badge className={dailyChallenge.difficulty === 'easy' ? 'bg-gaming-success/20 text-gaming-success' : dailyChallenge.difficulty === 'medium' ? 'bg-gaming-xp/20 text-gaming-xp' : 'bg-gaming-hp/20 text-gaming-hp'}>
                      {dailyChallenge.difficulty.toUpperCase()}
                    </Badge>
                    <p className="text-muted-foreground mt-3 line-clamp-3">{dailyChallenge.description}</p>
                    <Button variant="gaming" className="mt-4" onClick={() => setSelectedQuestion(dailyChallenge)}>
                      Start Challenge
                    </Button>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 rounded-lg bg-background/50">
                      <span className="text-muted-foreground">XP Reward</span>
                      <span className="text-gaming-xp font-semibold">{dailyChallenge.xpReward * 2} XP</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-background/50">
                      <span className="text-muted-foreground">Time Limit</span>
                      <span className="text-foreground">{dailyChallenge.timeLimit} minutes</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </TabsContent>

          {/* Battles */}
          <TabsContent value="battles">
            {isBattlesLoading ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground">Loading battles...</p>
              </div>
            ) : battlesData && battlesData.length > 0 ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-xl font-bold text-foreground">
                    Active DSA Battles
                  </h3>
                  <Link to="/create-battle">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Battle
                    </Button>
                  </Link>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {battlesData.map((battle: any) => (
                    <BattleCard key={battle._id || battle.id} battle={battle} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-16 card-gaming">
                <Swords className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-display text-xl font-bold text-foreground mb-2">
                  No DSA Battles Yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Create your first battle to compete with other players!
                </p>
                <Link to="/create-battle">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Battle
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>

          {/* Practice */}
          <TabsContent value="practice">
            {/* Progress Stats */}
            <div className="mb-6">
              <ProblemsSolvedProgress
                totalProblems={problemsData.length}
                solvedProblems={arenaProblems.filter((p: any) => p.isSolved).length}
                easySolved={arenaProblems.filter((p: any) => p.isSolved && p.difficulty === 'easy').length}
                mediumSolved={arenaProblems.filter((p: any) => p.isSolved && p.difficulty === 'medium').length}
                hardSolved={arenaProblems.filter((p: any) => p.isSolved && p.difficulty === 'hard').length}
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search problems..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
              <Select value={topic} onValueChange={setTopic}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Topic" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Topics">All Topics</SelectItem>
                  <SelectItem value="Arrays">Arrays</SelectItem>
                  <SelectItem value="Linked Lists">Linked Lists</SelectItem>
                  <SelectItem value="Stack">Stack</SelectItem>
                  <SelectItem value="Binary Search">Binary Search</SelectItem>
                  <SelectItem value="Sliding Window">Sliding Window</SelectItem>
                  <SelectItem value="Graph">Graph</SelectItem>
                  <SelectItem value="Two Pointers">Two Pointers</SelectItem>
                  <SelectItem value="Design">Design</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Problem Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProblems.map((problem: any) => (
                <ProblemCard 
                  key={problem._id || problem.id} 
                  problem={problem} 
                  onSelect={setSelectedQuestion} 
                />
              ))}
            </div>
          </TabsContent>

          {/* Leaderboard */}
          <TabsContent value="leaderboard">
            <LeaderboardTab userId={(user as any)?.id} />
          </TabsContent>
        </Tabs>
      </main>
      
      <Footer />

      {/* IDE Modal */}
      {selectedQuestion && (
        <IDEModal
          question={selectedQuestion}
          onClose={() => setSelectedQuestion(null)}
          onSolve={(question) => {
            // Invalidate queries to refresh problem list
            queryClient.invalidateQueries({ queryKey: ['dsa-problems'] });
            queryClient.invalidateQueries({ queryKey: ['daily-challenge'] });
          }}
        />
      )}
    </div>
  );
}
