import { useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { ParticipantCard } from "@/components/battle/ParticipantCard";
import { BattleChat } from "@/components/battle/BattleChat";
import { CheckInModal } from "@/components/battle/CheckInModal";
import { PowerUpCard } from "@/components/battle/PowerUpCard";
import { Button } from "@/components/ui/button";
import { mockBattles, mockChatMessages, mockPowerUps, currentUser, ChatMessage } from "@/data/mockData";
import { Calendar, Clock, Users, BookOpen, CheckCircle, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const BattleRoom = () => {
  const { id } = useParams();
  const { toast } = useToast();
  
  // Find battle from mock data
  const battle = mockBattles.find((b) => b.id === id) || mockBattles[0];
  
  const [messages, setMessages] = useState<ChatMessage[]>(mockChatMessages);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [hasCheckedIn, setHasCheckedIn] = useState(false);

  const getCurrentDay = () => {
    const start = new Date(battle.startDate);
    const now = new Date();
    const diff = Math.ceil((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, Math.min(diff, battle.duration));
  };

  const handleSendMessage = (message: string) => {
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      odiserId: currentUser.id,
      username: currentUser.username,
      avatar: currentUser.avatar,
      message,
      timestamp: new Date().toISOString(),
      type: "message",
    };
    setMessages([...messages, newMessage]);
  };

  const handlePingPlayer = () => {
    toast({
      title: "Ping sent!",
      description: "Inactive players have been notified.",
    });
  };

  const handleCheckIn = (data: { emoji: string; reflection: string }) => {
    setHasCheckedIn(true);
    console.log("Check-in data:", data);
  };

  const userParticipant = battle.participants.find((p) => p.odiserId === currentUser.id);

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
              {/* Battle Name */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">
                    {battle.habitCategory === "Coding" ? "⌨️" : battle.habitCategory === "Gym" ? "💪" : "🎯"}
                  </span>
                  <span className="text-xs font-display uppercase tracking-wider text-muted-foreground">
                    {battle.habitCategory}
                  </span>
                </div>
                <h1 className="font-display text-xl font-bold text-foreground">{battle.name}</h1>
              </div>

              {/* Progress */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Progress</span>
                  <span className="font-display text-sm font-bold text-primary">
                    Day {getCurrentDay()} / {battle.duration}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(getCurrentDay() / battle.duration) * 100}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-primary glow-primary"
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-muted/30 rounded-lg p-3 text-center">
                  <Users className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                  <p className="font-display text-lg font-bold text-foreground">
                    {battle.participants.filter((p) => p.status !== "eliminated").length}
                  </p>
                  <p className="text-xs text-muted-foreground">Active</p>
                </div>
                <div className="bg-muted/30 rounded-lg p-3 text-center">
                  <Calendar className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                  <p className="font-display text-lg font-bold text-foreground">
                    {battle.duration - getCurrentDay()}
                  </p>
                  <p className="text-xs text-muted-foreground">Days Left</p>
                </div>
              </div>

              {/* Check-in Window */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                <Clock className="w-4 h-4" />
                <span>Check-in: {battle.checkInWindow}</span>
              </div>

              {/* Rules */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Rules</span>
                </div>
                <p className="text-sm text-muted-foreground">{battle.rules}</p>
              </div>

              {/* Check-in Button */}
              {userParticipant && userParticipant.status !== "eliminated" && (
                <Button
                  onClick={() => setShowCheckIn(true)}
                  className="w-full"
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

              {/* Power-ups */}
              <div className="mt-6 pt-6 border-t border-border">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-4 h-4 text-xp" />
                  <span className="text-sm font-medium text-foreground">Power-Ups</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {mockPowerUps.slice(0, 2).map((powerUp) => (
                    <PowerUpCard key={powerUp.id} powerUp={powerUp} />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Center Panel - Participants */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-6"
          >
            <h2 className="font-display text-lg uppercase tracking-wider text-foreground mb-4">
              Battle Arena
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {battle.participants.map((participant, i) => (
                <motion.div
                  key={participant.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <ParticipantCard
                    participant={participant}
                    isCurrentUser={participant.odiserId === currentUser.id}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right Panel - Chat */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3"
          >
            <div className="h-[600px] sticky top-24">
              <BattleChat
                messages={messages}
                onSendMessage={handleSendMessage}
                onPingPlayer={handlePingPlayer}
              />
            </div>
          </motion.div>
        </div>
      </main>

      {/* Check-in Modal */}
      <CheckInModal
        isOpen={showCheckIn}
        onClose={() => setShowCheckIn(false)}
        onSubmit={handleCheckIn}
        battleName={battle.name}
      />
    </div>
  );
};

export default BattleRoom;
