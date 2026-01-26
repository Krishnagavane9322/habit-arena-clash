import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Shield } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-12">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-3xl md:text-4xl font-display font-bold">Privacy Policy</h1>
            </div>

            <div className="space-y-8 text-muted-foreground leading-relaxed">
              <section>
                <h2 className="text-xl font-bold text-foreground mb-4">1. Information We Collect</h2>
                <p>
                  We collect information you provide directly to us when you create an account, participate in battles, 
                  or communicate with us. This includes your username, email address, and habit progress data.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-bold text-foreground mb-4">2. How We Use Your Information</h2>
                <p>
                  We use the information we collect to operate, maintain, and provide the features of Habit Battle. 
                  This includes tracking your streaks, calculating battle results, and managing your XP and badges.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-bold text-foreground mb-4">3. Data Security</h2>
                <p>
                  We take reasonable measures to protect your personal information from loss, theft, misuse, 
                  and unauthorized access. However, no internet transmission is ever completely secure or error-free.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-bold text-foreground mb-4">4. Updates to This Policy</h2>
                <p>
                  We may change this Privacy Policy from time to time. If we make changes, we will notify you by 
                  revising the date at the top of the policy and, in some cases, providing additional notice.
                </p>
              </section>

              <div className="pt-8 border-t border-border">
                <p className="text-sm">Last Updated: January 26, 2026</p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
