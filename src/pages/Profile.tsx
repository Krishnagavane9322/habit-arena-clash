import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useAuthStore } from "@/stores/authStore";
import { StreakFlame } from "@/components/game/StreakFlame";
import { Trophy, Target, Swords, Calendar, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useState } from "react";
import { Link } from "react-router-dom";
import { EditProfileDialog } from "@/components/profile/EditProfileDialog";
import { FriendsPanel } from "@/components/social/FriendsPanel";

const Profile = () => {
  const { user: currentUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'friends'>('overview');

  const { data: profileData, isLoading, error } = useQuery({
    queryKey: ['profile', currentUser?.id],
    queryFn: async () => {
      console.log('Fetching profile for user ID:', currentUser?.id);
      const res = await api.get(`/users/profile/${currentUser?.id}`);
      console.log('Profile response:', res.data);
      return res.data.profile;
    },
    enabled: !!currentUser?.id,
    retry: 1
  });

  const isOwnProfile = currentUser?.id === profileData?.id || currentUser?.id === profileData?._id || !!currentUser; // Assume own profile for now if logged in and accessing /profile

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p>Please log in to view profile.</p>
        <Link to="/login"><Button>Login</Button></Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading profile...</div>;
  }

  if (error) {
    console.error('Profile error:', error);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-red-500">Error loading profile: {(error as any)?.message || 'Unknown error'}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  if (!profileData) {
    return <div className="min-h-screen flex items-center justify-center">No profile data found</div>;
  }

  const stats = profileData.statistics || { battlesJoined: 0, battlesWon: 0, battlesLost: 0, bestStreak: 0 };
  const totalBattles = stats.battlesWon + stats.battlesLost;
  const winRate = totalBattles > 0 ? Math.round((stats.battlesWon / totalBattles) * 100) : 0;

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
                  src={profileData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profileData.username}`}
                  alt={profileData.username}
                  className="w-32 h-32 rounded-full border-4 border-primary glow-primary"
                />
                <div className="absolute -bottom-2 -right-2 px-3 py-1 bg-primary text-primary-foreground text-sm font-bold rounded-full font-display">
                  Lv.{profileData.level}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="font-display text-3xl font-bold text-foreground mb-1">
                  {profileData.username}
                </h1>
                <p className="text-muted-foreground mb-4">{profileData.name}</p>
                <div className="flex items-center justify-center md:justify-start gap-2 mt-4 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(profileData.joinDate).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
                </div>
              </div>

              {/* Edit Button */}
              {isOwnProfile && (
                <EditProfileDialog currentUser={{
                  id: currentUser.id,
                  name: profileData.name,
                  username: profileData.username,
                  avatar: profileData.avatar
                }} />
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b border-border">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-1 font-display text-lg uppercase tracking-wider transition-colors relative ${
                activeTab === 'overview' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('friends')}
              className={`pb-3 px-1 font-display text-lg uppercase tracking-wider transition-colors relative ${
                activeTab === 'friends' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Friends
            </button>
          </div>

          {activeTab === 'overview' ? (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Swords, label: "Battles Joined", value: stats.battlesJoined, color: "text-primary" },
              { icon: Trophy, label: "Battles Won", value: stats.battlesWon, color: "text-xp" },
              { icon: Target, label: "Win Rate", value: `${winRate}%`, color: "text-hp" },
              { icon: null, label: "Best Streak", value: stats.bestStreak, color: "text-streak", isStreak: true },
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
              <span className="text-xp font-bold">{profileData.xp.toLocaleString()} XP Total</span>
            </div>
            <div className="h-4 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(profileData.xp % 1000) / 10}%` }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-full bg-xp glow-xp"
              />
            </div>
            <div className="flex justify-between mt-2 text-sm">
              <span className="text-muted-foreground">Level {profileData.level}</span>
              <span className="text-muted-foreground">{1000 - (profileData.xp % 1000)} XP to next level</span>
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
            {profileData.achievements && profileData.achievements.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {profileData.achievements.map((badge: any, i: number) => (
                  <motion.div
                    key={badge._id || badge.id || i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    className="bg-muted/30 rounded-xl p-4 text-center hover:bg-muted/50 transition-colors group"
                  >
                    <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">
                      {badge.icon || "🏆"}
                    </div>
                    <h3 className="font-semibold text-foreground text-sm mb-1">{badge.name}</h3>
                    <p className="text-xs text-muted-foreground">{badge.description}</p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No achievements yet. Start battling to earn badges!</p>
            )}
          </motion.div>
            </>
          ) : (
            <FriendsPanel />
          )}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
