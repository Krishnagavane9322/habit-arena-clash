import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FileText } from "lucide-react";

export default function TermsOfService() {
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
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-3xl md:text-4xl font-display font-bold">Terms of Service</h1>
            </div>

            <div className="space-y-8 text-muted-foreground leading-relaxed">
              <section>
                <h2 className="text-xl font-bold text-foreground mb-4">1. Acceptance of Terms</h2>
                <p>
                  By accessing or using Habit Battle, you agree to be bound by these Terms of Service. 
                  If you do not agree to all of these terms, do not use our services.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-bold text-foreground mb-4">2. User Accounts</h2>
                <p>
                  You are responsible for maintaining the confidentiality of your account and password. 
                  You agree to accept responsibility for all activities that occur under your account.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-bold text-foreground mb-4">3. Battle Conduct</h2>
                <p>
                  Habit Battle is built on trust and fair competition. Users found to be cheating or 
                  manipulating habit data to gain advantage in battles may have their accounts suspended or terminated.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-bold text-foreground mb-4">4. Limitation of Liability</h2>
                <p>
                  Habit Battle is provided "as is" without any warranties. We are not responsible for any 
                  direct or indirect damages resulting from your use of the platform.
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
