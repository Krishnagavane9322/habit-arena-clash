import { useState } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { QuestionCard } from '@/components/dsa/QuestionCard';
import { PuzzleCard } from '@/components/dsa/PuzzleCard';
import { BadgeCard } from '@/components/dsa/BadgeCard';
import { QuestionModal } from '@/components/dsa/QuestionModal';
import { PuzzleModal } from '@/components/dsa/PuzzleModal';
import { ShareModal } from '@/components/dsa/ShareModal';
import { dsaQuestions, puzzles, dsaBadges, userDSAStats, DSAQuestion, Puzzle } from '@/data/dsaData';
import { Share2, Trophy, Zap, Target, Flame, Code } from 'lucide-react';

export default function DSADashboard() {
  const [selectedQuestion, setSelectedQuestion] = useState<DSAQuestion | null>(null);
  const [selectedPuzzle, setSelectedPuzzle] = useState<Puzzle | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');

  const filteredQuestions = difficultyFilter === 'all' 
    ? dsaQuestions 
    : dsaQuestions.filter(q => q.difficulty === difficultyFilter);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold font-display text-foreground mb-2">
              DSA <span className="text-gaming-primary">Challenge</span> Arena
            </h1>
            <p className="text-muted-foreground">Solve problems, earn XP, share your progress</p>
          </div>
          <Button onClick={() => setShowShareModal(true)} className="bg-gaming-primary hover:bg-gaming-primary/90">
            <Share2 className="w-4 h-4 mr-2" /> Share Progress
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <motion.div whileHover={{ scale: 1.02 }} className="gaming-card p-4 text-center">
            <Code className="w-6 h-6 text-gaming-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{userDSAStats.totalSolved}</p>
            <p className="text-xs text-muted-foreground">Problems Solved</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="gaming-card p-4 text-center">
            <Zap className="w-6 h-6 text-gaming-xp mx-auto mb-2" />
            <p className="text-2xl font-bold text-gaming-xp">{userDSAStats.totalXp.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Total XP</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="gaming-card p-4 text-center">
            <Trophy className="w-6 h-6 text-gaming-accent mx-auto mb-2" />
            <p className="text-2xl font-bold text-gaming-accent">{userDSAStats.totalBp.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Battle Points</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="gaming-card p-4 text-center">
            <Flame className="w-6 h-6 text-gaming-streak mx-auto mb-2" />
            <p className="text-2xl font-bold text-gaming-streak">{userDSAStats.currentStreak}</p>
            <p className="text-xs text-muted-foreground">Day Streak</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="gaming-card p-4 text-center col-span-2 md:col-span-1">
            <Target className="w-6 h-6 text-foreground mx-auto mb-2" />
            <p className="text-lg font-bold text-foreground">{userDSAStats.rank}</p>
            <p className="text-xs text-muted-foreground">Current Rank</p>
          </motion.div>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="questions" className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="questions" className="data-[state=active]:bg-gaming-primary data-[state=active]:text-white">
              DSA Questions
            </TabsTrigger>
            <TabsTrigger value="puzzles" className="data-[state=active]:bg-gaming-accent data-[state=active]:text-white">
              Puzzles
            </TabsTrigger>
            <TabsTrigger value="badges" className="data-[state=active]:bg-gaming-xp data-[state=active]:text-black">
              Badges
            </TabsTrigger>
          </TabsList>

          <TabsContent value="questions" className="space-y-4">
            {/* Difficulty Filter */}
            <div className="flex gap-2 flex-wrap">
              {(['all', 'easy', 'medium', 'hard'] as const).map((level) => (
                <Button
                  key={level}
                  variant={difficultyFilter === level ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDifficultyFilter(level)}
                  className={difficultyFilter === level ? 'bg-gaming-primary' : ''}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                  {level !== 'all' && (
                    <span className="ml-1 text-xs opacity-70">
                      ({dsaQuestions.filter(q => q.difficulty === level).length})
                    </span>
                  )}
                </Button>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredQuestions.map((question) => (
                <QuestionCard key={question.id} question={question} onSelect={setSelectedQuestion} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="puzzles">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {puzzles.map((puzzle) => (
                <PuzzleCard key={puzzle.id} puzzle={puzzle} onSelect={setSelectedPuzzle} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="badges">
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {dsaBadges.map((badge) => (
                <BadgeCard key={badge.id} badge={badge} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />

      {/* Modals */}
      {selectedQuestion && (
        <QuestionModal
          question={selectedQuestion}
          onClose={() => setSelectedQuestion(null)}
          onSolve={() => {}}
        />
      )}
      {selectedPuzzle && (
        <PuzzleModal
          puzzle={selectedPuzzle}
          onClose={() => setSelectedPuzzle(null)}
          onSolve={() => {}}
        />
      )}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        stats={userDSAStats}
        username="ShadowWarrior"
      />
    </div>
  );
}
