import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BattleCard } from "@/components/battle/BattleCard";
import { Button } from "@/components/ui/button";
import { Swords, Filter } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const BrowseBattles = () => {
  const { user: currentUser } = useAuthStore();
  const [filter, setFilter] = useState<"all" | "upcoming" | "active">("all");

  const { data: battles = [], isLoading } = useQuery({
    queryKey: ['public-battles'],
    queryFn: async () => {
      const res = await api.get('/battles/all');
      return res.data;
    },
    enabled: !!currentUser
  });

  const filteredBattles = battles.filter((battle: any) => {
    if (filter === "all") return true;
    return battle.status === filter;
  });

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p>Please log in to browse battles.</p>
        <Link to="/login"><Button>Login</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-4xl font-bold text-foreground mb-2">
            Browse Public Battles
          </h1>
          <p className="text-muted-foreground">
            Join exciting battles and compete with other players
          </p>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="flex items-center gap-4 border-b border-border">
            {(["all", "upcoming", "active"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`pb-3 px-1 font-display text-sm uppercase tracking-wider transition-colors relative ${
                  filter === tab
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
                {filter === tab && (
                  <motion.div
                    layoutId="filterTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                  />
                )}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Battle Grid */}
        {isLoading ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Loading battles...</p>
          </div>
        ) : filteredBattles.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBattles.map((battle: any, i: number) => (
              <motion.div
                key={battle._id || battle.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <BattleCard battle={battle} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 card-gaming">
            <Swords className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display text-xl font-bold text-foreground mb-2">
              No battles found
            </h3>
            <p className="text-muted-foreground mb-6">
              Be the first to create a battle!
            </p>
            <Link to="/create-battle">
              <Button variant="default">Create Battle</Button>
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default BrowseBattles;
