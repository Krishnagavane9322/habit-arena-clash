import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Target, CheckCircle, Trophy, Swords } from "lucide-react";

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-12">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">
                How <span className="text-primary">Habit Battle</span> Works
              </h1>
              <p className="text-xl text-muted-foreground">
                Your journey from goal-setting to victory in three simple steps.
              </p>
            </div>

            <div className="space-y-24">
              <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="flex-1 space-y-6">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">01</div>
                  <h2 className="text-3xl font-display font-bold text-foreground">Join a Battle</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Browse the arena for active battles that match your personal goals. 
                    Whether it's fitness, coding, meditation, or daily reading, there's a battle waiting for you. 
                    You can also create your own private battle and invite friends for a more personal challenge.
                  </p>
                </div>
                <div className="flex-1 bg-card border border-border rounded-2xl p-8 flex items-center justify-center">
                  <Target className="w-32 h-32 text-primary opacity-20" />
                </div>
              </div>

              <div className="flex flex-col md:flex-row-reverse items-center gap-12">
                <div className="flex-1 space-y-6">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">02</div>
                  <h2 className="text-3xl font-display font-bold text-foreground">Check In Daily</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Consistency is your best weapon. Perform your habit and check in on the platform. 
                    Each successful check-in earns you XP and protects your HP. Missing a day causes damage to your health 
                    and risks your streak!
                  </p>
                </div>
                <div className="flex-1 bg-card border border-border rounded-2xl p-8 flex items-center justify-center">
                  <CheckCircle className="w-32 h-32 text-primary opacity-20" />
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="flex-1 space-y-6">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">03</div>
                  <h2 className="text-3xl font-display font-bold text-foreground">Win & Level Up</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Outlast your opponents to claim victory. At the end of the battle, winners are rewarded with 
                    exclusive badges, massive XP boosts, and a spot on the global leaderboard. Use your rewards 
                    to unlock powerful items in the shop.
                  </p>
                </div>
                <div className="flex-1 bg-card border border-border rounded-2xl p-8 flex items-center justify-center">
                  <Trophy className="w-32 h-32 text-primary opacity-20" />
                </div>
              </div>
            </div>

            <div className="mt-24 bg-primary/5 border border-primary/20 rounded-2xl p-12 text-center">
              <h2 className="text-3xl font-display font-bold text-foreground mb-6">Ready to enter the arena?</h2>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Join thousands of warriors who are already leveling up their lives through competition and community.
              </p>
              <Swords className="w-16 h-16 text-primary mx-auto mb-6" />
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
