import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, Suspense, lazy } from "react";
import { useAuthStore } from "./stores/authStore";
import ScrollToTop from "./components/ScrollToTop";
import { PageLoader } from "./components/ui/PageLoader";

const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CreateBattle = lazy(() => import("./pages/CreateBattle"));
const BattleRoom = lazy(() => import("./pages/BattleRoom"));
const BattleResults = lazy(() => import("./pages/BattleResults"));
const Profile = lazy(() => import("./pages/Profile"));
const DSAArena = lazy(() => import("./pages/DSAArena"));
const DSAProblemPage = lazy(() => import("./pages/DSAProblemPage"));
const CodingHome = lazy(() => import("./pages/CodingHome"));
const CodingLanguageList = lazy(() => import("./pages/CodingLanguageList"));
const CodingProblemPage = lazy(() => import("./pages/CodingProblemPage"));
const BrowseBattles = lazy(() => import("./pages/BrowseBattles"));
const PowerUpsShop = lazy(() => import("./pages/PowerUpsShop"));
const About = lazy(() => import("./pages/About"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const Careers = lazy(() => import("./pages/Careers"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Features = lazy(() => import("./pages/Features"));
const NotFound = lazy(() => import("./pages/NotFound"));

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
            <Suspense fallback={<PageLoader />}>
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
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    );
};

export default App;
