import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Trophy, Flame, Target, Share2, ArrowRight, Medal, Zap } from "lucide-react";
import Confetti from "@/components/effects/Confetti";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";

const BattleResults = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuthStore();
  
  // Fetch battle results from backend
  const { data, isLoading, error } = useQuery({
    queryKey: ['battle-results', id],
    queryFn: async () => {
      const response = await api.get(`/battles/${id}/results`);
      return response.data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading results...</div>;
  }

  if (error || !data) {
    return <div className="min-h-screen flex items-center justify-center">Error loading battle results</div>;
  }

  const { battle, awards, leaderboard } = data;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <Confetti />
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 10, stiffness: 100 }}
              className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-xp/20 mb-6"
            >
              <Trophy className="w-12 h-12 text-xp" />
            </motion.div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
              Battle Complete!
            </h1>
            <p className="text-muted-foreground">
              {battle.name} has ended. Here are the final standings.
            </p>
          </div>

          {/* Awards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[
              { title: "Winner", player: awards.winner, icon: Trophy, color: "text-xp" },
              { title: "MVP", player: awards.mvp, icon: Medal, color: "text-primary" },
              { title: "Longest Streak", player: awards.longestStreak, icon: Flame, color: "text-streak" },
            ].filter(award => award.player).map((award, i) => (
              <motion.div
                key={award.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="card-gaming p-6 text-center"
              >
                <award.icon className={`w-10 h-10 mx-auto mb-4 ${award.color}`} />
                <p className="text-xs font-display uppercase tracking-wider text-muted-foreground mb-2">
                  {award.title}
                </p>
                <img
                  src={award.player.avatar}
                  alt={award.player.username}
                  className="w-16 h-16 rounded-full mx-auto mb-3 border-2 border-primary"
                />
                <h3 className="font-display text-lg font-bold text-foreground">
                  {award.player.username}
                </h3>
                {award.title === "MVP" && (
                  <p className="text-sm text-xp">{award.player.xp} XP</p>
                )}
                {award.title === "Longest Streak" && (
                  <p className="text-sm text-streak">{award.player.streak} days</p>
                )}
              </motion.div>
            ))}
          </div>

          {/* Leaderboard */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card-gaming overflow-hidden mb-8"
          >
            <div className="p-4 border-b border-border">
              <h2 className="font-display text-lg uppercase tracking-wider text-foreground">
                Final Leaderboard
              </h2>
            </div>
            <div className="divide-y divide-border">
              {leaderboard.map((participant, index) => (
                <motion.div
                  key={participant.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.05 }}
                  className={`flex items-center gap-4 p-4 ${
                    participant.userId === currentUser?.id ? "bg-primary/5" : ""
                  }`}
                >
                  {/* Rank */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-bold ${
                    index === 0 ? "bg-xp text-xp-foreground" :
                    index === 1 ? "bg-muted-foreground/30 text-foreground" :
                    index === 2 ? "bg-streak/30 text-streak" :
                    "bg-muted text-muted-foreground"
                  }`}>
                    {index + 1}
                  </div>

                  {/* Avatar & Name */}
                  <div className="flex items-center gap-3 flex-1">
                    <img
                      src={participant.avatar}
                      alt={participant.username}
                      className={`w-10 h-10 rounded-full border-2 ${
                        participant.status === "eliminated" ? "grayscale border-muted" : "border-border"
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {participant.username}
                        </span>
                        {participant.userId === currentUser?.id && (
                          <span className="text-xs px-1.5 py-0.5 bg-primary/20 text-primary rounded">
                            You
                          </span>
                        )}
                      </div>
                      {participant.status === "eliminated" && (
                        <span className="text-xs text-destructive">Eliminated</span>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 text-sm">
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-xp">
                        <Zap className="w-4 h-4" />
                        <span className="font-bold">{participant.xp}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">XP</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-streak">
                        <Flame className="w-4 h-4" />
                        <span className="font-bold">{participant.longestStreak}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Streak</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/dashboard">
              <Button variant="hero" size="lg">
                Join New Battle
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Button variant="outline" size="lg">
              <Share2 className="w-5 h-5 mr-2" />
              Share Results
            </Button>
          </motion.div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default BattleResults;
