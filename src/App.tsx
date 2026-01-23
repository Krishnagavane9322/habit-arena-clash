import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateBattle from "./pages/CreateBattle";
import BattleRoom from "./pages/BattleRoom";
import BattleResults from "./pages/BattleResults";
import Profile from "./pages/Profile";
import DSADashboard from "./pages/DSADashboard";
import DSAArena from "./pages/DSAArena";
import DSAProblemPage from "./pages/DSAProblemPage";
import CodingHome from "./pages/CodingHome";
import CodingLanguageList from "./pages/CodingLanguageList";
import CodingProblemPage from "./pages/CodingProblemPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/create-battle" element={<CreateBattle />} />
          <Route path="/battle/:id" element={<BattleRoom />} />
          <Route path="/battle/:id/results" element={<BattleResults />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/dsa" element={<DSADashboard />} />
          <Route path="/dsa-arena" element={<DSAArena />} />
          <Route path="/dsa-arena/problem/:id" element={<DSAProblemPage />} />
          <Route path="/coding" element={<CodingHome />} />
          <Route path="/coding/:language" element={<CodingLanguageList />} />
          <Route path="/coding/problem/:id" element={<CodingProblemPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
