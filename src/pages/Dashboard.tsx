import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BattleCard } from "@/components/battle/BattleCard";
import { Button } from "@/components/ui/button";
import { currentUser, mockBattles } from "@/data/mockData";
import { Trophy, Target, Flame, Plus, Swords, TrendingUp } from "lucide-react";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<"active" | "upcoming" | "completed">("active");

  const userBattles = {
    active: mockBattles.filter((b) => b.status === "active"),
    upcoming: mockBattles.filter((b) => b.status === "upcoming"),
    completed: mockBattles.filter((b) => b.status === "completed"),
  };

  const getUserParticipantData = (battleId: string) => {
    const battle = mockBattles.find((b) => b.id === battleId);
    const participant = battle?.participants.find((p) => p.odiserId === currentUser.id);
    if (!participant) return undefined;
    return {
      hp: participant.hp,
      maxHp: participant.maxHp,
      xp: participant.xp,
      currentStreak: participant.currentStreak,
    };
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* User Profile Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="card-gaming p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              {/* Avatar & Info */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.username}
                    className="w-20 h-20 rounded-full border-4 border-primary glow-primary"
                  />
                  <div className="absolute -bottom-1 -right-1 px-2 py-0.5 bg-primary text-primary-foreground text-xs font-bold rounded-full">
                    Lv.{currentUser.level}
                  </div>
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold text-foreground">
                    {currentUser.username}
                  </h1>
                  <p className="text-muted-foreground text-sm">{currentUser.fullName}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 flex-1 md:justify-end">
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Trophy className="w-4 h-4 text-xp" />
                  </div>
                  <p className="font-display text-xl font-bold text-xp">{currentUser.totalXp.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Total XP</p>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Target className="w-4 h-4 text-hp" />
                  </div>
                  <p className="font-display text-xl font-bold text-hp">{currentUser.wins}</p>
                  <p className="text-xs text-muted-foreground">Wins</p>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <TrendingUp className="w-4 h-4 text-destructive" />
                  </div>
                  <p className="font-display text-xl font-bold text-destructive">{currentUser.losses}</p>
                  <p className="text-xs text-muted-foreground">Losses</p>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Flame className="w-4 h-4 text-streak" />
                  </div>
                  <p className="font-display text-xl font-bold text-streak">{currentUser.longestStreak}</p>
                  <p className="text-xs text-muted-foreground">Best Streak</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-4 mb-8"
        >
          <Link to="/create-battle">
            <Button variant="hero" size="lg">
              <Plus className="w-5 h-5 mr-2" />
              Create Battle
            </Button>
          </Link>
          <Button variant="outline" size="lg">
            <Swords className="w-5 h-5 mr-2" />
            Find Public Battles
          </Button>
        </motion.div>

        {/* Battle Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-4 mb-6 border-b border-border">
            {(["active", "upcoming", "completed"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 px-1 font-display text-sm uppercase tracking-wider transition-colors relative ${
                  activeTab === tab
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab} ({userBattles[tab].length})
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Battle Grid */}
          {userBattles[activeTab].length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userBattles[activeTab].map((battle, i) => (
                <motion.div
                  key={battle.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <BattleCard
                    battle={battle}
                    userParticipant={getUserParticipantData(battle.id)}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 card-gaming">
              <Swords className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display text-xl font-bold text-foreground mb-2">
                No {activeTab} battles
              </h3>
              <p className="text-muted-foreground mb-6">
                {activeTab === "active"
                  ? "Join a battle to start competing!"
                  : activeTab === "upcoming"
                  ? "No battles scheduled yet."
                  : "Complete a battle to see it here."}
              </p>
              <Link to="/create-battle">
                <Button variant="default">Create Your First Battle</Button>
              </Link>
            </div>
          )}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;
