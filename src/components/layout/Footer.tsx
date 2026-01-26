import { Link } from "react-router-dom";
import { Swords, Twitter, Github, Mail } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

export function Footer() {
  const { user } = useAuthStore();
  const isAuthenticated = !!user;

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2">
              <Swords className="w-8 h-8 text-primary" />
              <span className="font-display text-xl font-bold tracking-wider">
                <span className="text-primary">HABIT</span>
                <span className="text-foreground">BATTLE</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm">
              Turn your habits into epic battles. Compete, grow, and win together.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-display text-sm uppercase tracking-wider text-foreground mb-4">Product</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/how-it-works" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/features" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/powerups" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Power-Ups Shop
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-display text-sm uppercase tracking-wider text-foreground mb-4">Company</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/coding" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Coding Arena
                </Link>
              </li>
              <li>
                <Link to="/careers" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-display text-sm uppercase tracking-wider text-foreground mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/privacy" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-muted-foreground hover:text-primary text-sm transition-colors">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 mt-8 border-t border-border">
          <p className="text-muted-foreground text-sm">
            © 2026 HabitBattle. All rights reserved.
          </p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <a href="https://x.com/KrishnaGav72413" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="https://github.com/Krishnagavane9322" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
              <Github className="w-5 h-5" />
            </a>
            <a href="mailto:krishnagavane26@gmail.com" className="text-muted-foreground hover:text-primary transition-colors">
              <Mail className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
