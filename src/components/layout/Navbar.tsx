import { Link, useLocation } from "react-router-dom";
import { Swords, User, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { currentUser } from "@/data/mockData";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isAuthenticated = location.pathname !== "/" && location.pathname !== "/login" && location.pathname !== "/register";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative">
              <Swords className="w-8 h-8 text-primary transition-transform group-hover:rotate-12" />
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="font-display text-xl font-bold tracking-wider">
              <span className="text-primary">HABIT</span>
              <span className="text-foreground">BATTLE</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {isAuthenticated ? (
              <>
                <Link 
                  to="/dashboard" 
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    location.pathname === "/dashboard" ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  Dashboard
                </Link>
                <Link 
                  to="/dsa-arena" 
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    location.pathname.startsWith("/dsa") ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  DSA Arena
                </Link>
                <Link 
                  to="/coding" 
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    location.pathname.startsWith("/coding") ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  Coding Arena
                </Link>
                <Link 
                  to="/create-battle" 
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    location.pathname === "/create-battle" ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  Create Battle
                </Link>
                <div className="flex items-center gap-4 ml-4">
                  <Link to="/profile" className="flex items-center gap-2 group">
                    <img 
                      src={currentUser.avatar} 
                      alt={currentUser.username}
                      className="w-8 h-8 rounded-full border-2 border-primary/50 group-hover:border-primary transition-colors"
                    />
                    <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                      {currentUser.username}
                    </span>
                  </Link>
                  <Button variant="ghost" size="icon" asChild>
                    <Link to="/">
                      <LogOut className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link to="/register">
                  <Button variant="default">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-4">
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/dashboard" 
                    className="text-foreground hover:text-primary transition-colors py-2"
                    onClick={() => setIsOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="/create-battle" 
                    className="text-foreground hover:text-primary transition-colors py-2"
                    onClick={() => setIsOpen(false)}
                  >
                    Create Battle
                  </Link>
                  <Link 
                    to="/profile" 
                    className="text-foreground hover:text-primary transition-colors py-2"
                    onClick={() => setIsOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link 
                    to="/" 
                    className="text-muted-foreground hover:text-foreground transition-colors py-2"
                    onClick={() => setIsOpen(false)}
                  >
                    Logout
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">Login</Button>
                  </Link>
                  <Link to="/register" onClick={() => setIsOpen(false)}>
                    <Button variant="default" className="w-full">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
