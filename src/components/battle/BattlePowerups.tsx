import { motion } from "framer-motion";
import { Shield, Zap, Heart, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/authStore";

interface BattlePowerupsProps {
  battleId: string;
  className?: string;
}

export const BattlePowerups = ({ battleId, className = "" }: BattlePowerupsProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const { data: powerups = [] } = useQuery({
    queryKey: ['my-powerups'],
    queryFn: async () => {
      const res = await api.get('/powerups/my');
      return res.data;
    }
  });

  const usePowerupMutation = useMutation({
    mutationFn: async (type: string) => {
      const res = await api.post('/powerups/use', { type, battleId });
      return res.data;
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Power-up Activated!",
        description: `Successfully used ${variables}`,
      });
      queryClient.invalidateQueries({ queryKey: ['my-powerups'] });
      queryClient.invalidateQueries({ queryKey: ['battle-leaderboard', battleId] });
      // Invalidate battle details if needed (e.g. for participant status)
      queryClient.invalidateQueries({ queryKey: ['battle', battleId] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to use power-up",
        description: error.response?.data?.message || "Something went wrong",
        variant: "destructive",
      });
    }
  });

  const getIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'shield day': return Shield;
      case 'double xp': return Zap;
      case 'extra life': return Heart;
      case 'streak freeze': return Flame;
      default: return Zap;
    }
  };

  const getType = (name: string) => {
      // Map display names to backend types if they differ, or use name directly
      // Backend expects: 'Shield', 'Double XP', 'Revive Token'
      // Seeded names: 'Shield Day', 'Double XP', 'Extra Life', 'Streak Freeze'
      
      if (name === "Shield Day") return "Shield";
      if (name === "Extra Life") return "Revive Token";
      return name;
  };

  const battlePowerups = powerups.filter((p: any) => 
    ['Shield Day', 'Double XP', 'Extra Life', 'Streak Freeze'].includes(p.name) && p.quantity > 0
  );

  if (battlePowerups.length === 0) return null;

  return (
    <div className={`card-gaming p-4 mb-6 ${className}`}>
      <h3 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-500" />
        My Power-ups
      </h3>
      <div className="space-y-3">
        {battlePowerups.map((p: any) => {
          const Icon = getIcon(p.name);
          const type = getType(p.name);
          
          return (
            <div key={p.powerupId} className="flex items-center justify-between bg-muted/30 p-2 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.quantity} available</p>
                </div>
              </div>
              <Button 
                size="sm" 
                variant="outline"
                className="h-8 text-xs"
                onClick={() => usePowerupMutation.mutate(type)}
                disabled={usePowerupMutation.isPending}
              >
                Use
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
