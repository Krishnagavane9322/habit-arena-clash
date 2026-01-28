import { motion } from 'framer-motion';
import { Code2, Trophy, Zap, Target } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { LanguageCard } from '@/components/coding/LanguageCard';
import { languageMetadata } from '@/data/codingData';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export default function CodingHome() {
  // Fetch real languages and counts from backend
  const { data: languagesData = [], isLoading: isLoadingLangs } = useQuery({
    queryKey: ['coding-languages'],
    queryFn: async () => {
      const res = await api.get('/coding/languages');
      return res.data.languages || [];
    }
  });

  // Fetch all coding problems for aggregate stats
  const { data: allProblemsSize = 0 } = useQuery({
    queryKey: ['coding-problems-total'],
    queryFn: async () => {
      const res = await api.get('/coding/problems');
      return res.data.problems?.length || 0;
    }
  });

  // Construct full language objects by merging backend counts with static metadata
  const codingLanguages = languagesData.map((lang: any) => ({
    ...lang,
    ...(languageMetadata[lang.id] || {
      name: lang.id,
      icon: '💻',
      description: 'Solve coding challenges in this language',
      color: 'hsl(210, 50%, 50%)'
    })
  }));

  const stats = [
    { icon: Code2, label: 'Total Problems', value: allProblemsSize > 0 ? `${allProblemsSize}+` : '0', color: 'text-primary' },
    { icon: Trophy, label: 'Languages', value: codingLanguages.length.toString(), color: 'text-gaming-xp' },
    { icon: Zap, label: 'XP Available', value: (allProblemsSize * 50).toLocaleString() + '+', color: 'text-gaming-streak' },
    { icon: Target, label: 'Topics Covered', value: '10', color: 'text-secondary' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-6">
              <Code2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Master Any Language</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
              <span className="text-foreground">Coding</span>{' '}
              <span className="text-primary">Arena</span>
            </h1>
            
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Choose your language, solve challenges, and level up your programming skills. 
              Compete, learn, and earn XP across multiple programming languages.
            </p>
          </motion.div>
          
          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="bg-card rounded-xl border border-border p-4 text-center hover:border-primary/50 transition-colors"
              >
                <stat.icon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
          
          {/* Language Selection */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-2xl font-display font-bold text-foreground mb-6 text-center">
              Choose Your Language
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {codingLanguages.map((language, index) => (
                <LanguageCard 
                  key={language.id} 
                  language={language} 
                  index={index}
                  problems={[]} // LanguageCard handles its own internal logic or we can pass an empty array
                />
              ))}
            </div>
          </motion.div>
          
          {/* Feature highlights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div className="bg-card/50 rounded-xl border border-border p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Code2 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">In-Browser IDE</h3>
              <p className="text-sm text-muted-foreground">
                Write, run, and test your code directly in the browser with syntax highlighting
              </p>
            </div>
            
            <div className="bg-card/50 rounded-xl border border-border p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-gaming-xp/10 flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-gaming-xp" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Earn XP</h3>
              <p className="text-sm text-muted-foreground">
                Solve problems to earn XP points and unlock achievements
              </p>
            </div>
            
            <div className="bg-card/50 rounded-xl border border-border p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Track Progress</h3>
              <p className="text-sm text-muted-foreground">
                Monitor your progress across languages and difficulty levels
              </p>
            </div>
          </motion.div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
