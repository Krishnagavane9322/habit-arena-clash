import { motion } from 'framer-motion';
import { ArrowRight, Code2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CodingLanguage } from '@/data/codingData';
import { Button } from '@/components/ui/button';

interface LanguageCardProps {
  language: CodingLanguage;
  index: number;
}

export function LanguageCard({ language, index }: LanguageCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="relative group"
    >
      {/* Glow effect */}
      <div 
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-500"
        style={{ backgroundColor: language.color }}
      />
      
      <div className="relative bg-card rounded-2xl border border-border overflow-hidden hover:border-primary/50 transition-all duration-300">
        {/* Top accent bar */}
        <div 
          className="h-1.5 w-full"
          style={{ background: `linear-gradient(90deg, ${language.color}, ${language.color}80)` }}
        />
        
        <div className="p-6">
          {/* Icon and language name */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div 
                className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
                style={{ backgroundColor: `${language.color}20` }}
              >
                {language.icon}
              </div>
              <div>
                <h3 className="text-xl font-display font-bold text-foreground">
                  {language.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {language.problemCount} Problems
                </p>
              </div>
            </div>
            
            <Code2 
              className="w-6 h-6 opacity-50 group-hover:opacity-100 transition-opacity"
              style={{ color: language.color }}
            />
          </div>
          
          {/* Description */}
          <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
            {language.description}
          </p>
          
          {/* Stats */}
          <div className="flex items-center gap-4 mb-6 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gaming-success/10 text-gaming-success">
              <span className="w-1.5 h-1.5 rounded-full bg-gaming-success" />
              Easy: {Math.floor(language.problemCount * 0.4)}
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gaming-xp/10 text-gaming-xp">
              <span className="w-1.5 h-1.5 rounded-full bg-gaming-xp" />
              Medium: {Math.floor(language.problemCount * 0.4)}
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gaming-hp/10 text-gaming-hp">
              <span className="w-1.5 h-1.5 rounded-full bg-gaming-hp" />
              Hard: {Math.floor(language.problemCount * 0.2)}
            </div>
          </div>
          
          {/* CTA Button */}
          <Link to={`/coding/${language.id}`}>
            <Button 
              className="w-full group/btn"
              style={{ 
                background: `linear-gradient(135deg, ${language.color}, ${language.color}CC)`,
              }}
            >
              View Questions
              <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
