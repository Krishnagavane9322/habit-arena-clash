import { useNavigate, Link } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BattleCard } from "@/components/battle/BattleCard";
import { Swords, Target, Trophy, Users, Flame, Zap, ArrowRight, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const Index = () => {
  const { user } = useAuthStore();
  const isAuthenticated = !!user;
  const navigate = useNavigate();

  useEffect(() => {
    // If user is authenticated and lands on "/" without a hash, redirect to dashboard
    if (isAuthenticated && !window.location.hash) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);
  // Fetch platform statistics
  const { data: platformStats } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: async () => {
      const response = await api.get('/stats/platform');
      return response.data;
    },
    staleTime: 60000, // Cache for 1 minute
  });

  // Fetch featured battles (active and upcoming, public only)
  const { data: battles = [] } = useQuery({
    queryKey: ['featured-battles'],
    queryFn: async () => {
      const response = await api.get('/battles?status=active,upcoming&isPublic=true&limit=3');
      return response.data;
    },
    staleTime: 30000, // Cache for 30 seconds
  });

  const featuredBattles = battles.slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden gradient-hero">
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        
        {/* Glow effects */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[128px]" />

        <div className="container mx-auto px-4 pt-24 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full bg-primary/10 border border-primary/30">
                <Swords className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">The Gamified Habit Platform</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
            >
              Turn Your Habits Into{" "}
              <span className="text-primary text-glow-primary">Battles.</span>
              <br />
              <span className="text-secondary">Win</span> or{" "}
              <span className="text-destructive">Lose.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
            >
              Join live multiplayer habit battles. Compete with friends, track your progress with HP & XP, 
              and finally build the habits that matter.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/register">
                <Button variant="hero" size="xl" className="group">
                  Join Battle
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to="/create-battle">
                <Button variant="outline" size="xl">
                  Create Battle
                </Button>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 1, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-3xl mx-auto"
            >
              {[
                { value: platformStats ? `${(platformStats.totalUsers / 1000).toFixed(1)}K+` : "...", label: "Warriors" },
                { value: platformStats ? `${(platformStats.totalBattles / 1000).toFixed(1)}K+` : "...", label: "Battles" },
                { value: platformStats ? `${(platformStats.totalCheckIns / 1000).toFixed(0)}K+` : "...", label: "Check-ins" },
                { value: platformStats ? `${platformStats.longestStreak}` : "...", label: "Day Streak Record" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <p className="font-display text-2xl md:text-3xl font-bold text-primary">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/50 flex items-start justify-center p-1">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-3 rounded-full bg-primary"
            />
          </div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Three simple steps to transform your habits into an epic battle arena
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: Target,
                step: "01",
                title: "Join a Battle",
                description: "Find a habit battle that matches your goals or create your own. Invite friends or battle with strangers.",
              },
              {
                icon: CheckCircle,
                step: "02",
                title: "Check In Daily",
                description: "Complete your habit and check in each day. Every check-in gives you XP and protects your HP.",
              },
              {
                icon: Trophy,
                step: "03",
                title: "Win & Level Up",
                description: "Maintain your streak, defeat opponents, and climb the leaderboard. Winners get badges and glory!",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="relative p-6 card-gaming text-center group"
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground font-display text-xs rounded-full">
                  Step {item.step}
                </div>
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <item.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Battle Features
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Everything you need to stay consistent and win
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Flame,
                title: "Streaks",
                description: "Build momentum with daily streaks. The longer your streak, the more XP you earn.",
                color: "text-streak",
              },
              {
                icon: Zap,
                title: "Power-Ups",
                description: "Use shields, extra lives, and double XP boosts strategically to stay in the fight.",
                color: "text-xp",
              },
              {
                icon: Users,
                title: "Multiplayer",
                description: "Battle 1v1 or in groups. Chat, ping teammates, and push each other to succeed.",
                color: "text-primary",
              },
              {
                icon: Trophy,
                title: "Leaderboards",
                description: "Compete for MVP, longest streak, and comeback player of each battle.",
                color: "text-secondary",
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 card-gaming group hover:border-primary/50 transition-colors"
              >
                <feature.icon className={`w-10 h-10 ${feature.color} mb-4`} />
                <h3 className="font-display text-lg font-bold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Battles */}
      <section className="py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
                Featured Battles
              </h2>
              <p className="text-muted-foreground">Join an active battle and start competing today</p>
            </div>
            <Link to="/dashboard" className="hidden md:block">
              <Button variant="outline">
                View All Battles
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredBattles.map((battle) => (
              <BattleCard key={battle._id} battle={battle} />
            ))}
          </div>

          <div className="text-center mt-8 md:hidden">
            <Link to="/dashboard">
              <Button variant="outline">
                View All Battles
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-6">
              Ready to Battle?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of warriors who are building habits the fun way. 
              Your first battle is waiting.
            </p>
            <Link to="/register">
              <Button variant="hero" size="xl">
                Start Your Journey
                <Swords className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
