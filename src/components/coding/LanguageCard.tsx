import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CodingLanguage } from '@/data/codingData';
import { useMemo } from 'react';

interface LanguageCardProps {
  language: CodingLanguage;
  index: number;
  problems: any[];
}

export function LanguageCard({ language, index, problems }: LanguageCardProps) {
  // Calculate real stats from passed problems
  const stats = useMemo(() => {
    // Prefer pre-calculated counts if available (from dynamic backend data)
    if (typeof language.easyCount !== 'undefined') {
      return {
        total: language.problemCount,
        easy: language.easyCount,
        medium: language.mediumCount,
        hard: language.hardCount,
      };
    }
    
    // Fallback to client-side calculation if problems array is provided (legacy/mock)
    const problemsList = problems || [];
    return {
      total: problemsList.length,
      easy: problemsList.filter(p => p.difficulty?.toLowerCase() === 'easy').length,
      medium: problemsList.filter(p => p.difficulty?.toLowerCase() === 'medium').length,
      hard: problemsList.filter(p => p.difficulty?.toLowerCase() === 'hard').length,
    };
  }, [language, problems]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -8 }}
      className="group h-full"
    >
      <Link to={`/coding/${language.id}`} className="block h-full">
        <div className="h-full bg-card rounded-2xl border border-border p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 flex flex-col">
          {/* Icon & Title */}
          <div className="flex items-center gap-4 mb-4">
            <div 
              className="w-16 h-16 rounded-xl flex items-center justify-center text-4xl transition-transform group-hover:scale-110 flex-shrink-0"
              style={{ backgroundColor: `${language.color}20` }}
            >
              {language.icon}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-display font-bold text-foreground group-hover:text-primary transition-colors">
                {language.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {stats.total} problems
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
            {language.description}
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="text-center p-2 rounded-lg bg-gaming-success/10">
              <p className="text-lg font-bold text-gaming-success">{stats.easy}</p>
              <p className="text-xs text-muted-foreground">Easy</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-gaming-xp/10">
              <p className="text-lg font-bold text-gaming-xp">{stats.medium}</p>
              <p className="text-xs text-muted-foreground">Medium</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-gaming-hp/10">
              <p className="text-lg font-bold text-gaming-hp">{stats.hard}</p>
              <p className="text-xs text-muted-foreground">Hard</p>
            </div>
          </div>

          {/* CTA */}
          <Button 
            variant="outline" 
            className="w-full group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all mt-auto"
          >
            Start Solving
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </Link>
    </motion.div>
  );
}
