import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Briefcase, Heart, Rocket, Users } from "lucide-react";

export default function Careers() {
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
                Work at <span className="text-primary">Habit Battle</span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Help us build the future of gamified personal growth.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 mb-16">
              <div className="space-y-6">
                <h2 className="text-2xl font-display font-bold text-foreground">Why Join Us?</h2>
                <p className="text-muted-foreground leading-relaxed">
                  At Habit Battle, we believe that the best work happens when people are passionate about the mission. 
                  We are a small, dedicated team of engineers, designers, and habit-enthusiasts working to solve the 
                  consistency problem for thousands of people worldwide.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  We value autonomy, creativity, and a results-driven mindset. We're building a platform that we 
                  actually use ourselves every day.
                </p>
              </div>
              <div className="bg-card border border-border rounded-2xl p-8 flex items-center justify-center">
                <Briefcase className="w-32 h-32 text-primary opacity-20" />
              </div>
            </div>

            <h2 className="text-2xl font-display font-bold text-foreground mb-8 text-center">Our Core Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              {[
                { icon: Heart, label: "User First", desc: "Every feature we build starts with the user experience." },
                { icon: Rocket, label: "Innovation", desc: "We constantly experiment with new gaming mechanics for habits." },
                { icon: Users, label: "Collaboration", desc: "We win together, just like our users do in battles." }
              ].map((item, i) => (
                <div key={i} className="bg-card/50 border border-border rounded-xl p-6 text-center">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">{item.label}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-8 text-center">
              <h2 className="text-2xl font-display font-bold text-foreground mb-4">Future Opportunities</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                While we don't have any specific openings at the moment, we're always looking for talented 
                individuals who are passionate about gamification and productivity. 
              </p>
              <p className="text-muted-foreground mt-4">
                Stay tuned for future updates as we grow our arena!
              </p>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
