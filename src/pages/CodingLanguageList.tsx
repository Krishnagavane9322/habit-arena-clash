import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Search, Filter, Code2 } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ProblemListCard } from '@/components/coding/ProblemListCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { codingLanguages, topicFilters } from '@/data/codingData';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

export default function CodingLanguageList() {
  const { language } = useParams<{ language: string }>();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const { user } = useAuthStore();

  const languageInfo = codingLanguages.find(l => l.id === language);
  
  // Fetch user's solved problems
  const { data: userData } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const res = await api.get(`/users/profile/${user.id}`);
      return res.data.profile;
    },
    enabled: !!user?.id
  });
  
  const solvedProblemIds = useMemo(() => {
    if (!userData?.dsaSolved) return [];
    return userData.dsaSolved.map((s: any) => 
      typeof s.problemId === 'string' ? s.problemId : s.problemId?.toString()
    );
  }, [userData]);
  
  // Fetch problems from API
  const { data: problemsData = [], isLoading } = useQuery({
    queryKey: ['coding-problems', language, selectedDifficulty, selectedTopic, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('language', language || 'javascript');
      if (selectedDifficulty) params.append('difficulty', selectedDifficulty);
      if (selectedTopic) params.append('topic', selectedTopic);
      if (searchQuery) params.append('search', searchQuery);
      
      try {
        const res = await api.get(`/coding/problems?${params.toString()}`);
        const apiProblems = res.data.problems || [];
        
        // Fallback to mock data if API returns empty
        if (apiProblems.length === 0) {
          const { getAllProblems } = await import('@/data/codingData');
          const mockProblems = getAllProblems();
          // Filter mock problems by language and mark as solved
          return mockProblems
            .filter((p: any) => p.language === language)
            .map((p: any) => ({
              ...p,
              isSolved: solvedProblemIds.includes(p.id)
            }));
        }
        
        // Mark API problems as solved
        return apiProblems.map((p: any) => ({
          ...p,
          isSolved: solvedProblemIds.includes(p.id || p._id?.toString())
        }));
      } catch (error) {
        console.error('API error, falling back to mock data:', error);
        // Fallback to mock data on error
        const { getAllProblems } = await import('@/data/codingData');
        const mockProblems = getAllProblems();
        return mockProblems
          .filter((p: any) => p.language === language)
          .map((p: any) => ({
            ...p,
            isSolved: solvedProblemIds.includes(p.id)
          }));
      }
    },
    enabled: !!language
  });
  
  // Client-side filtering for search (since backend might not handle all filters)
  const filteredProblems = useMemo(() => {
    return problemsData.filter((problem: any) => {
      const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          problem.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [problemsData, searchQuery]);

  const difficulties = ['Easy', 'Medium', 'Hard'];

  if (!languageInfo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Language not found</h1>
          <Link to="/coding">
            <Button>Back to Coding Arena</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading problems...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Link 
              to="/coding" 
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Languages
            </Link>
            
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl"
                style={{ backgroundColor: `${languageInfo.color}20` }}
              >
                {languageInfo.icon}
              </div>
              <div>
                <h1 className="text-3xl font-display font-bold text-foreground">
                  {languageInfo.name} Problems
                </h1>
                <p className="text-muted-foreground">
                  {filteredProblems.length} problems available
                </p>
              </div>
            </div>
          </motion.div>
          
          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl border border-border p-4 mb-6"
          >
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search problems..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Difficulty filters */}
            <div className="mb-4">
              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                <Filter className="w-3 h-3" />
                Difficulty
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={selectedDifficulty === null ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedDifficulty(null)}
                >
                  All
                </Badge>
                {difficulties.map(diff => (
                  <Badge
                    key={diff}
                    variant={selectedDifficulty === diff ? 'default' : 'outline'}
                    className={cn(
                      'cursor-pointer',
                      selectedDifficulty === diff && diff === 'Easy' && 'bg-gaming-success hover:bg-gaming-success/90',
                      selectedDifficulty === diff && diff === 'Medium' && 'bg-gaming-xp hover:bg-gaming-xp/90',
                      selectedDifficulty === diff && diff === 'Hard' && 'bg-gaming-hp hover:bg-gaming-hp/90',
                    )}
                    onClick={() => setSelectedDifficulty(diff === selectedDifficulty ? null : diff)}
                  >
                    {diff}
                  </Badge>
                ))}
              </div>
            </div>
            
            {/* Topic filters */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                <Code2 className="w-3 h-3" />
                Topic
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={selectedTopic === null ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedTopic(null)}
                >
                  All Topics
                </Badge>
                {topicFilters.map(topic => (
                  <Badge
                    key={topic}
                    variant={selectedTopic === topic ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => setSelectedTopic(topic === selectedTopic ? null : topic)}
                  >
                    {topic}
                  </Badge>
                ))}
              </div>
            </div>
          </motion.div>
          
          {/* Problem list */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-3"
          >
            {filteredProblems.length > 0 ? (
              filteredProblems.map((problem, index) => (
                <ProblemListCard 
                  key={problem.id} 
                  problem={problem} 
                  index={index}
                />
              ))
            ) : (
              <div className="text-center py-12">
                <Code2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No problems found matching your filters</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDifficulty(null);
                    setSelectedTopic(null);
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </motion.div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
