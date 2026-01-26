import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Zap, Shield, Heart, Flame, ShoppingCart, Lock } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

interface PowerUp {
  _id: string;
  name: string;
  description: string;
  cost: number;
  effect: string;
  icon: string;
  category: string;
}

const PowerUpsShop = () => {
  const { user, isLoading: isAuthLoading } = useAuthStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch available power-ups
  const { data: powerUps = [], isLoading: isPowerUpsLoading } = useQuery({
    queryKey: ['powerups'],
    queryFn: async () => {
      const response = await api.get('/powerups');
      return response.data;
    },
  });

  // Fetch user's current XP
  const { data: userProfile } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: async () => {
      const response = await api.get(`/users/profile/${user?.id}`);
      return response.data.profile;
    },
    enabled: !!user?.id,
  });

  // Purchase power-up mutation
  const purchaseMutation = useMutation({
    mutationFn: async (powerUpId: string) => {
      const response = await api.post(`/powerups/${powerUpId}/purchase`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['user-powerups'] });
      toast({
        title: "Power-Up Purchased!",
        description: "The power-up has been added to your inventory.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Purchase Failed",
        description: error.response?.data?.message || "Not enough XP or power-up unavailable",
        variant: "destructive",
      });
    },
  });

  const getIconComponent = (iconName: string) => {
    const icons: Record<string, any> = {
      'heart': Heart,
      'shield': Shield,
      'zap': Zap,
      'flame': Flame,
    };
    return icons[iconName.toLowerCase()] || Zap;
  };

  const getRarityColor = (cost: number) => {
    if (cost >= 1000) return "text-legendary border-legendary";
    if (cost >= 750) return "text-epic border-epic";
    if (cost >= 500) return "text-rare border-rare";
    return "text-primary border-primary";
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Zap className="w-12 h-12 text-primary animate-pulse mx-auto" />
          <p className="text-muted-foreground">Authenticating warrior...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p>Please log in to access the Power-Ups Shop.</p>
        <Link to="/login"><Button>Login</Button></Link>
      </div>
    );
  }

  const isLoading = isPowerUpsLoading;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Power-Ups Shop
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
            Enhance your battle performance with powerful boosts and abilities
          </p>
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 border border-primary/30 rounded-full">
            <Zap className="w-5 h-5 text-primary" />
            <span className="font-display text-lg font-bold text-primary">
              {userProfile?.xp || 0} XP Available
            </span>
          </div>
        </motion.div>

        {/* Power-Ups Grid */}
        {isLoading ? (
          <div className="text-center">Loading power-ups...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {powerUps.map((powerUp: PowerUp, index: number) => {
              const IconComponent = getIconComponent(powerUp.icon);
              const canAfford = (userProfile?.xp || 0) >= powerUp.cost;
              
              return (
                <motion.div
                  key={powerUp._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`card-gaming p-6 relative overflow-hidden group hover:border-primary/50 transition-all ${
                    !canAfford ? 'opacity-60' : ''
                  }`}
                >
                  {/* Icon */}
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center border-2 ${getRarityColor(powerUp.cost)}`}>
                    <IconComponent className={`w-8 h-8 ${getRarityColor(powerUp.cost).split(' ')[0]}`} />
                  </div>

                  {/* Name & Description */}
                  <h3 className="font-display text-xl font-bold text-foreground text-center mb-2">
                    {powerUp.name}
                  </h3>
                  <p className="text-sm text-muted-foreground text-center mb-4">
                    {powerUp.description}
                  </p>

                  {/* Effect */}
                  <div className="bg-muted/30 rounded-lg p-3 mb-4">
                    <p className="text-xs text-muted-foreground mb-1">Effect:</p>
                    <p className="text-sm font-semibold text-foreground">{powerUp.effect}</p>
                  </div>

                  {/* Cost & Purchase */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-xp" />
                      <span className="font-display text-lg font-bold text-xp">
                        {powerUp.cost}
                      </span>
                    </div>
                    <Button
                      onClick={() => purchaseMutation.mutate(powerUp._id)}
                      disabled={!canAfford || purchaseMutation.isPending}
                      size="sm"
                      className="gap-2"
                    >
                      {!canAfford && <Lock className="w-4 h-4" />}
                      <ShoppingCart className="w-4 h-4" />
                      {purchaseMutation.isPending ? "Purchasing..." : "Buy"}
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {powerUps.length === 0 && !isLoading && (
          <div className="text-center text-muted-foreground">
            No power-ups available at the moment. Check back later!
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default PowerUpsShop;
