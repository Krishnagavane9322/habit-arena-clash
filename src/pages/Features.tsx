import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Flame, Zap, Users, Trophy, Shield, Swords, Target, TrendingUp } from "lucide-react";

export default function Features() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-12">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">
                Arena <span className="text-primary">Features</span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Explore the tools and mechanics designed to keep you motivated and consistent.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-24">
              {[
                {
                  icon: Flame,
                  title: "Streak System",
                  desc: "Build massive momentum with daily check-ins. Long streaks unlock multiplier bonuses and legendary badges.",
                  color: "text-streak"
                },
                {
                  icon: Zap,
                  title: "Power-Ups & Shop",
                  desc: "Exchange your hard-earned XP for shields, extra lives, and damage boosts to use strategically in battles.",
                  color: "text-xp"
                },
                {
                  icon: Users,
                  title: "Multiplayer Arena",
                  desc: "Battle in 1v1 duels or join group arenas with up to 20 players. Real-time chat and progress tracking.",
                  color: "text-primary"
                },
                {
                  icon: Trophy,
                  title: "Global Leaderboards",
                  desc: "Climb the ranks and compete with warriors worldwide for the title of the world's most consistent person.",
                  color: "text-secondary"
                },
                {
                  icon: Shield,
                  title: "HP Management",
                  desc: "Your consistency is your health. Miss a day, and your HP drops. Run out of HP, and you're out of the battle.",
                  color: "text-hp"
                },
                {
                  icon: TrendingUp,
                  title: "Detailed Analytics",
                  desc: "Track your progress with beautiful charts and insights. Understand your habits better than ever before.",
                  color: "text-xp"
                }
              ].map((feature, i) => (
                <div key={i} className="card-gaming p-8 group hover:border-primary/50 transition-all">
                  <div className="w-14 h-14 rounded-xl bg-muted/30 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <feature.icon className={`w-8 h-8 ${feature.color}`} />
                  </div>
                  <h3 className="text-2xl font-display font-bold text-foreground mb-4">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-card border border-border rounded-2xl p-12 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Swords className="w-64 h-64 text-primary rotate-12" />
              </div>
              <div className="relative z-10 max-w-2xl">
                <h2 className="text-3xl font-display font-bold text-foreground mb-6">More Than Just a Habit Tracker</h2>
                <p className="text-muted-foreground mb-8 text-lg">
                  Habit Battle combines psychological triggers with gaming mechanics to create the most 
                  effective environment for personal growth.
                </p>
                <div className="flex flex-wrap gap-4">
                  <span className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-bold">Psychology Backed</span>
                  <span className="px-4 py-2 bg-secondary/10 text-secondary rounded-full text-sm font-bold">Community Driven</span>
                  <span className="px-4 py-2 bg-xp/10 text-xp rounded-full text-sm font-bold">Gamified Experience</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
