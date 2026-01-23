import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Trophy, Swords, Code, Filter, Search } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProblemCard } from '@/components/arena/ProblemCard';
import { BattleTypeCard } from '@/components/arena/BattleTypeCard';
import { LevelProgressBar } from '@/components/arena/LevelProgressBar';
import { AICoachWidget } from '@/components/arena/AICoachWidget';
import { LeaderboardPanel } from '@/components/arena/LeaderboardPanel';
import { arenaProblems, dsaBattles, topicFilters, globalLeaderboard } from '@/data/arenaData';
import { userDSAStats } from '@/data/dsaData';

export default function DSAArena() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('daily');
  const [difficulty, setDifficulty] = useState('all');
  const [topic, setTopic] = useState('All Topics');
  const [searchQuery, setSearchQuery] = useState('');

  const dailyChallenge = arenaProblems.find(p => p.isDailyChallenge);
  
  const filteredProblems = arenaProblems.filter(p => {
    const matchesDifficulty = difficulty === 'all' || p.difficulty === difficulty;
    const matchesTopic = topic === 'All Topics' || p.category === topic;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDifficulty && matchesTopic && matchesSearch;
  });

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
            <LevelProgressBar currentXp={userDSAStats.totalXp} compact />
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
                    <Button variant="gaming" className="mt-4" onClick={() => navigate(`/dsa-arena/problem/${dailyChallenge.id}`)}>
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
                    <div className="flex justify-between p-3 rounded-lg bg-background/50">
                      <span className="text-muted-foreground">Participants</span>
                      <span className="text-foreground">{dailyChallenge.participants.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </TabsContent>

          {/* Battles */}
          <TabsContent value="battles">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dsaBattles.map((battle) => (
                <BattleTypeCard 
                  key={battle.id} 
                  battle={battle} 
                  onJoin={(b) => navigate(`/dsa-arena/problem/${b.problemId}`)} 
                />
              ))}
            </div>
          </TabsContent>

          {/* Practice */}
          <TabsContent value="practice">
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
                  {topicFilters.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Problem Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProblems.map((problem) => (
                <ProblemCard 
                  key={problem.id} 
                  problem={problem} 
                  onSelect={(p) => navigate(`/dsa-arena/problem/${p.id}`)} 
                />
              ))}
            </div>
          </TabsContent>

          {/* Leaderboard */}
          <TabsContent value="leaderboard">
            <LeaderboardPanel entries={globalLeaderboard} currentUserId="user-1" />
          </TabsContent>
        </Tabs>
      </main>
      
      <Footer />
    </div>
  );
}
