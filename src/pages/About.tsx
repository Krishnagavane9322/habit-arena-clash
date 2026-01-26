import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Swords, Users, Target, Trophy } from "lucide-react";

export default function About() {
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
                About <span className="text-primary">Habit Battle</span>
              </h1>
              <p className="text-xl text-muted-foreground">
                We're on a mission to make personal growth as engaging as your favorite video game.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 mb-16">
              <div className="space-y-6">
                <h2 className="text-2xl font-display font-bold text-foreground">Our Vision</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Habit Battle was born from a simple observation: building new habits is hard, but games are addictive. 
                  We wondered, "What if we could combine the two?"
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Our platform turns your daily goals into epic multiplayer battles. Whether you're trying to drink 
                  more water, code every day, or hit the gym, Habit Battle provides the community and competition 
                  you need to stay consistent.
                </p>
              </div>
              <div className="bg-card border border-border rounded-2xl p-8 flex items-center justify-center">
                <Swords className="w-32 h-32 text-primary opacity-20" />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
              {[
                { icon: Users, label: "Community", desc: "Battle with friends or join global arenas." },
                { icon: Target, label: "Consistency", desc: "Build streaks and protect your HP." },
                { icon: Trophy, label: "Rewards", desc: "Earn badges, XP, and unlock power-ups." },
                { icon: Swords, label: "Competition", desc: "1v1 or group battles for ultimate glory." }
              ].map((item, i) => (
                <div key={i} className="text-center">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-foreground mb-1">{item.label}</h3>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="prose prose-invert max-w-none">
              <h2 className="text-2xl font-display font-bold text-foreground mb-4">Join the Arena</h2>
              <p className="text-muted-foreground mb-6">
                Thousands of warriors are already leveling up their lives. Are you ready to join the battle?
              </p>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
