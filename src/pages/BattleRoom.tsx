import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { CheckInModal } from "@/components/battle/CheckInModal";
import { AddProblemModal } from "@/components/battle/AddProblemModal";
import { Button } from "@/components/ui/button";
import { Calendar, Users, CheckCircle, Swords, Plus, Trash2, Code, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { BattlePowerups } from "@/components/battle/BattlePowerups";

const BattleRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showAddProblem, setShowAddProblem] = useState(false);
  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'problems'>('leaderboard');

  // Fetch battle details
  const { data: battle, isLoading } = useQuery({
    queryKey: ['battle', id],
    queryFn: async () => {
      const res = await api.get(`/battles/${id}`);
      return res.data;
    },
    enabled: !!id
  });

  // Fetch leaderboard
  const { data: leaderboard = [] } = useQuery({
    queryKey: ['battle-leaderboard', id],
    queryFn: async () => {
      const res = await api.get(`/battles/${id}/leaderboard`);
      return res.data;
    },
    enabled: !!id
  });

  // Fetch battle problems
  const { data: battleProblems = [] } = useQuery({
    queryKey: ['battle-problems', id],
    queryFn: async () => {
      const res = await api.get(`/battles/${id}/problems`);
      return res.data;
    },
    enabled: !!id
  });

  const getDuration = () => {
    if (!battle) return 0;
    const start = new Date(battle.startDate);
    const end = new Date(battle.endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getCurrentDay = () => {
    if (!battle) return 1;
    const start = new Date(battle.startDate);
    const now = new Date();
    const diff = Math.ceil((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, Math.min(diff, getDuration()));
  };

  const handleJoinBattle = async () => {
    setIsJoining(true);
    try {
      await api.post(`/battles/${id}/join`);
      toast({ title: "Success!", description: "You've joined the battle!" });
      queryClient.invalidateQueries({ queryKey: ['battle-leaderboard', id] });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to join battle",
        variant: "destructive",
      });
    } finally {
      setIsJoining(false);
    }
  };

  const handleCheckIn = async (data: { emoji: string; reflection: string }) => {
    try {
      await api.post(`/battles/${id}/checkin`, { note: data.reflection });
      setHasCheckedIn(true);
      toast({ title: "Checked in!", description: "You earned 20 XP!" });
      queryClient.invalidateQueries({ queryKey: ['battle-leaderboard', id] });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to check in",
        variant: "destructive",
      });
    }
  };

  const handleDeleteBattle = async () => {
    if (!confirm('Are you sure you want to delete this battle? This action cannot be undone.')) {
      return;
    }
    
    setIsDeleting(true);
    try {
      await api.delete(`/battles/${id}/delete`);
      toast({ title: "Battle deleted", description: "Battle has been deleted successfully" });
      navigate('/dashboard');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete battle",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRemoveProblem = async (problemId: string) => {
    try {
      await api.delete(`/battles/${id}/problems/${problemId}`);
      toast({ title: "Problem removed" });
      queryClient.invalidateQueries({ queryKey: ['battle-problems', id] });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to remove problem",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading battle...</p>
      </div>
    );
  }

  if (!battle) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Battle not found</h1>
          <Button onClick={() => navigate('/battles')}>Browse Battles</Button>
        </div>
      </div>
    );
  }

  const isCreator = battle.creator?._id === currentUser?.id || battle.creator === currentUser?.id;
  const isParticipant = leaderboard.some((p: any) => p.user?._id === currentUser?.id || p.user === currentUser?.id);
  const duration = getDuration();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Panel - Battle Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-3"
          >
            <div className="card-gaming p-5 sticky top-24">
              <div className="mb-6">
                <h1 className="font-display text-xl font-bold text-foreground">{battle.name}</h1>
                <p className="text-sm text-muted-foreground mt-1">{battle.description}</p>
              </div>

              {/* Progress */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Progress</span>
                  <span className="font-display text-sm font-bold text-primary">
                    Day {getCurrentDay()} / {duration}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(getCurrentDay() / duration) * 100}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-primary glow-primary"
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-muted/30 rounded-lg p-3 text-center">
                  <Users className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                  <p className="font-display text-lg font-bold text-foreground">{leaderboard.length}</p>
                  <p className="text-xs text-muted-foreground">Active</p>
                </div>
                <div className="bg-muted/30 rounded-lg p-3 text-center">
                  <Calendar className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                  <p className="font-display text-lg font-bold text-foreground">
                    {Math.max(0, duration - getCurrentDay())}
                  </p>
                  <p className="text-xs text-muted-foreground">Days Left</p>
                </div>
              </div>

              {/* Action Buttons */}
              {!isParticipant ? (
                <Button onClick={handleJoinBattle} className="w-full mb-3" size="lg" disabled={isJoining}>
                  <Swords className="w-5 h-5 mr-2" />
                  {isJoining ? "Joining..." : "Join Battle"}
                </Button>
              ) : (
                <Button
                  onClick={() => setShowCheckIn(true)}
                  className="w-full mb-3"
                  size="lg"
                  disabled={hasCheckedIn}
                >
                  {hasCheckedIn ? (
                    <>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Checked In Today
                    </>
                  ) : (
                    "Check In Now"
                  )}
                </Button>
              )}

              {/* Creator Actions */}
              {isCreator && (
                <Button
                  onClick={handleDeleteBattle}
                  variant="destructive"
                  className="w-full"
                  size="sm"
                  disabled={isDeleting}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {isDeleting ? "Deleting..." : "Delete Battle"}
                </Button>
              )}

              {/* Power-ups Section */}
              {isParticipant && (
                <div className="mt-6 pt-6 border-t border-border">
                  <BattlePowerups 
                    battleId={id!} 
                    className="shadow-none border-0 p-0 mb-0 bg-transparent" 
                  />
                </div>
              )}
            </div>
          </motion.div>

          {/* Center Panel - Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-9"
          >
            {/* Tab Headers */}
            <div className="flex gap-4 mb-6 border-b border-border">
              <button
                onClick={() => setActiveTab('leaderboard')}
                className={`pb-3 px-1 font-display text-sm uppercase tracking-wider transition-colors relative ${
                  activeTab === 'leaderboard' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Leaderboard
                {activeTab === 'leaderboard' && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('problems')}
                className={`pb-3 px-1 font-display text-sm uppercase tracking-wider transition-colors relative ${
                  activeTab === 'problems' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Problems ({battleProblems.length})
                {activeTab === 'problems' && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'leaderboard' ? (
              <div className="space-y-3">
                {leaderboard.length > 0 ? (
                  leaderboard.map((participant: any, i: number) => (
                    <motion.div
                      key={participant._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="card-gaming p-4 flex items-center gap-4"
                    >
                      <div className="text-2xl font-bold text-muted-foreground w-8">#{i + 1}</div>
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">
                          {participant.user?.username || 'Unknown'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {participant.xp || 0} XP • Streak: {participant.streak?.current || 0}
                        </p>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="card-gaming p-8 text-center">
                    <p className="text-muted-foreground">No participants yet. Be the first to join!</p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                {isCreator && (
                  <Button onClick={() => setShowAddProblem(true)} className="mb-4">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Problem
                  </Button>
                )}
                
                {/* Battle Status Message */}
                {battle.status === 'upcoming' && (
                  <>
                    <div className="mb-4 p-4 bg-secondary/20 border border-secondary rounded-lg">
                      <p className="text-sm text-foreground font-semibold">
                        🔒 Problems are locked until the battle starts
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(battle.startDate).toLocaleDateString()} - {new Date(battle.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    
                    {battle.registrationDeadline && (
                      <div className="flex items-center gap-2 mb-4">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Registration Closes</p>
                          <p className="text-sm font-medium">
                            {new Date(battle.registrationDeadline).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                )}
                
                <div className="space-y-3">
                  {battleProblems.length > 0 ? (
                    battleProblems.map((bp: any, i: number) => (
                      <motion.div
                        key={bp._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className={`card-gaming p-4 ${battle.status === 'upcoming' ? 'opacity-60' : ''}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-foreground">
                                {bp.problemId?.title || 'Problem'}
                              </h3>
                              {battle.status === 'upcoming' && (
                                <span className="text-xs bg-secondary/20 text-secondary px-2 py-1 rounded">
                                  🔒 Locked
                                </span>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Badge variant={
                                bp.problemId?.difficulty === 'Easy' ? 'default' :
                                bp.problemId?.difficulty === 'Medium' ? 'secondary' : 'destructive'
                              }>
                                {bp.problemId?.difficulty}
                              </Badge>
                              <Badge variant="outline">{bp.xpReward} XP</Badge>
                              <Badge variant="outline">{bp.problemType.toUpperCase()}</Badge>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {isParticipant && battle.status === 'active' && (
                              <Link to={bp.problemType === 'dsa' ? `/dsa-arena/problem/${bp.problemId?._id}` : `/coding/problem/${bp.problemId?._id}`}>
                                <Button size="sm">
                                  <Code className="w-4 h-4 mr-1" />
                                  Solve
                                </Button>
                              </Link>
                            )}
                            {isParticipant && battle.status !== 'active' && (
                              <Button size="sm" disabled title="Battle not started yet">
                                <Code className="w-4 h-4 mr-1" />
                                Locked
                              </Button>
                            )}
                            {isCreator && (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleRemoveProblem(bp.problemId?._id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="card-gaming p-8 text-center">
                      <p className="text-muted-foreground">
                        {isCreator ? 'No problems added yet. Click "Add Problem" to get started!' : 'No problems in this battle yet.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Modals */}
      <CheckInModal
        isOpen={showCheckIn}
        onClose={() => setShowCheckIn(false)}
        onSubmit={handleCheckIn}
        battleName={battle.name}
      />
      
      <AddProblemModal
        isOpen={showAddProblem}
        onClose={() => setShowAddProblem(false)}
        battleId={id!}
        onProblemAdded={() => {
          queryClient.invalidateQueries({ queryKey: ['battle-problems', id] });
          toast({ title: "Problem added!", description: "Problem has been added to the battle" });
        }}
      />
    </div>
  );
};

export default BattleRoom;
