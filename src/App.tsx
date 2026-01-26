import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "./stores/authStore";

import Index from "./pages/Index";
import ScrollToTop from "./components/ScrollToTop";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import CreateBattle from "./pages/CreateBattle";
import BattleRoom from "./pages/BattleRoom";
import BattleResults from "./pages/BattleResults";
import Profile from "./pages/Profile";
import DSAArena from "./pages/DSAArena";
import DSAProblemPage from "./pages/DSAProblemPage";
import CodingHome from "./pages/CodingHome";
import CodingLanguageList from "./pages/CodingLanguageList";
import CodingProblemPage from "./pages/CodingProblemPage";
import BrowseBattles from "./pages/BrowseBattles";
import PowerUpsShop from "./pages/PowerUpsShop";
import About from "./pages/About";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Careers from "./pages/Careers";
import HowItWorks from "./pages/HowItWorks";
import Features from "./pages/Features";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
    const checkAuth = useAuthStore((state) => state.checkAuth);
  
    useEffect(() => {
      checkAuth();
    }, [checkAuth]);

    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/browse-battles" element={<BrowseBattles />} />
              <Route path="/create-battle" element={<CreateBattle />} />
              <Route path="/battle/:id" element={<BattleRoom />} />
              <Route path="/battle/:id/results" element={<BattleResults />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/powerups" element={<PowerUpsShop />} />
              <Route path="/dsa" element={<DSAArena />} />
              <Route path="/dsa-arena" element={<DSAArena />} />
              <Route path="/dsa-arena/problem/:id" element={<DSAProblemPage />} />
              <Route path="/coding" element={<CodingHome />} />
              <Route path="/coding/:language" element={<CodingLanguageList />} />
              <Route path="/coding/problem/:id" element={<CodingProblemPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/features" element={<Features />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    );
};

export default App;
