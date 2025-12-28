import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { currentUser } from "@/data/mockData";
import { StreakFlame } from "@/components/game/StreakFlame";
import { Trophy, Target, Swords, Calendar, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const Profile = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {/* Profile Header */}
          <div className="card-gaming p-8 mb-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
              {/* Avatar */}
              <div className="relative">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.username}
                  className="w-32 h-32 rounded-full border-4 border-primary glow-primary"
                />
                <div className="absolute -bottom-2 -right-2 px-3 py-1 bg-primary text-primary-foreground text-sm font-bold rounded-full font-display">
                  Lv.{currentUser.level}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="font-display text-3xl font-bold text-foreground mb-1">
                  {currentUser.username}
                </h1>
                <p className="text-muted-foreground mb-4">{currentUser.fullName}</p>
                <p className="text-foreground max-w-md">{currentUser.bio}</p>
                <div className="flex items-center justify-center md:justify-start gap-2 mt-4 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(currentUser.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
                </div>
              </div>

              {/* Edit Button */}
              <Button variant="outline" size="sm">
                <Edit2 className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Swords, label: "Battles Joined", value: currentUser.wins + currentUser.losses, color: "text-primary" },
              { icon: Trophy, label: "Battles Won", value: currentUser.wins, color: "text-xp" },
              { icon: Target, label: "Win Rate", value: `${Math.round((currentUser.wins / (currentUser.wins + currentUser.losses)) * 100)}%`, color: "text-hp" },
              { icon: null, label: "Best Streak", value: currentUser.longestStreak, color: "text-streak", isStreak: true },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card-gaming p-6 text-center"
              >
                {stat.isStreak ? (
                  <div className="flex justify-center mb-2">
                    <StreakFlame streak={stat.value as number} size="lg" />
                  </div>
                ) : (
                  <>
                    {stat.icon && <stat.icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />}
                    <p className={`font-display text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                  </>
                )}
                <p className="text-sm text-muted-foreground mt-2">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* XP Progress */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card-gaming p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-foreground">Level Progress</h2>
              <span className="text-xp font-bold">{currentUser.totalXp.toLocaleString()} XP Total</span>
            </div>
            <div className="h-4 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(currentUser.totalXp % 1000) / 10}%` }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-full bg-xp glow-xp"
              />
            </div>
            <div className="flex justify-between mt-2 text-sm">
              <span className="text-muted-foreground">Level {currentUser.level}</span>
              <span className="text-muted-foreground">{1000 - (currentUser.totalXp % 1000)} XP to next level</span>
            </div>
          </motion.div>

          {/* Badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card-gaming p-6"
          >
            <h2 className="font-display text-lg font-bold text-foreground mb-6">Achievements</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {currentUser.badges.map((badge, i) => (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="bg-muted/30 rounded-xl p-4 text-center hover:bg-muted/50 transition-colors group"
                >
                  <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">
                    {badge.icon}
                  </div>
                  <h3 className="font-semibold text-foreground text-sm mb-1">{badge.name}</h3>
                  <p className="text-xs text-muted-foreground">{badge.description}</p>
                  <p className="text-xs text-primary mt-2">
                    {new Date(badge.earnedAt).toLocaleDateString()}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
