import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Play, Send, ChevronDown, ChevronUp, 
  Zap, Clock, CheckCircle, XCircle, Lightbulb,
  Layout, Maximize2, Terminal, Settings2, RotateCcw
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CodeEditor } from '@/components/ide/CodeEditor';
import { TestCasePanel, TestResult } from '@/components/ide/TestCasePanel';
import XPGainAnimation from '@/components/effects/XPGainAnimation';
import { ShareResultModal } from '@/components/arena/ShareResultModal';
import Confetti from '@/components/effects/Confetti';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ArenaProblem, AIFeedback } from '@/data/arenaData';
import { useCodingStore } from '@/stores/codingStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';

const difficultyConfig = {
  easy: { color: 'text-gaming-success', bg: 'bg-gaming-success/10', border: 'border-gaming-success/30' },
  medium: { color: 'text-gaming-xp', bg: 'bg-gaming-xp/10', border: 'border-gaming-xp/30' },
  hard: { color: 'text-gaming-hp', bg: 'bg-gaming-hp/10', border: 'border-gaming-hp/30' },
};

export default function DSAProblemPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // States
  const [activeTestIndex, setActiveTestIndex] = useState(0);
  const [consoleExpanded, setConsoleExpanded] = useState(true);
  const [consoleTab, setConsoleTab] = useState('testcase');
  const [localTestCases, setLocalTestCases] = useState<{ input: string, expected: string }[]>([]);
  const [showHints, setShowHints] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const {
    currentLanguage,
    currentCode,
    isRunning,
    isSubmitting,
    testResults,
    submissionStatus,
    showXpAnimation,
    xpGained,
    setCurrentLanguage,
    setCurrentCode,
    setIsRunning,
    setIsSubmitting,
    setTestResults,
    setSubmissionStatus,
    triggerXpGain,
    hideXpAnimation,
    resetProblemState,
  } = useCodingStore();

  const queryClient = useQueryClient();

  // Fetch problem from backend
  const { data: problem, isLoading, error } = useQuery({
    queryKey: ['dsa-problem', id],
    queryFn: async () => {
      const response = await api.get(`/dsa/problems/${id}`);
      return response.data.problem as ArenaProblem;
    },
    enabled: !!id,
  });

  // Initialize code when problem or language changes
  useEffect(() => {
    if (problem) {
      // Set current language from problem if mismatched
      if (!currentLanguage) {
        setCurrentLanguage('javascript');
      }
      
      const starterCode = problem.starterCode[currentLanguage || 'javascript'] || '';
      
      if (starterCode && !currentCode) {
        setCurrentCode(starterCode);
        resetProblemState();
      }

      // Initialize local test cases
      if (problem.testCases && localTestCases.length === 0) {
        setLocalTestCases(problem.testCases.filter(t => !t.isHidden).map(t => ({
          input: t.input,
          expected: t.expected || (t as any).expectedOutput
        })));
      }
    }
  }, [problem, currentLanguage, currentCode]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground animate-pulse">Loading problem...</p>
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Problem not found</h1>
            <Link to="/dsa-arena">
              <Button>Back to Arena</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const config = difficultyConfig[problem.difficulty] || difficultyConfig.easy;

  const handleRun = async () => {
    setIsRunning(true);
    setTestResults([]);
    setConsoleExpanded(true);
    
    try {
      const response = await api.post(`/dsa/problems/${id}/run`, {
        code: currentCode,
        language: currentLanguage,
        testCases: localTestCases
      });
      
      const { testResults: results, passedTests, totalTests } = response.data;
      
      const formattedResults: TestResult[] = results.map((r: any) => ({
        input: r.input,
        expected: r.expectedOutput,
        actual: r.actualOutput,
        passed: r.passed,
        executionTime: r.executionTime,
        error: r.error,
        status: r.status,
        stdout: r.stdout
      }));
      
      setTestResults(formattedResults);
      setConsoleTab('result');
      
      if (passedTests === totalTests) {
        toast({ title: "✅ All tests passed!", description: "Ready to submit?" });
      }
    } catch (err: any) {
      toast({
        title: "Execution error",
        description: err.response?.data?.message || err.message,
        variant: "destructive",
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setTestResults([]);
    setConsoleExpanded(true);
    
    try {
      const response = await api.post(`/dsa/problems/${id}/submit`, {
        code: currentCode,
        language: currentLanguage
      });
      
      const { success, status, xpEarned, isFirstSolve, testResults: serverResults } = response.data;
      
      if (success && status === 'accepted') {
        setSubmissionStatus('success');
        setConsoleTab('result');
        setShowConfetti(true);
        if (isFirstSolve) triggerXpGain(xpEarned);
        
        setTimeout(() => setShowShare(true), 1500);
      } else {
        setSubmissionStatus('failed');
        setConsoleTab('result');
        toast({ title: "❌ Submission failed", variant: "destructive" });
      }

      if (serverResults) {
        const formattedResults: TestResult[] = serverResults.map((r: any) => ({
          input: r.input,
          expected: r.expectedOutput,
          actual: r.actualOutput,
          passed: r.passed,
          executionTime: r.executionTime,
          error: r.error,
          status: r.status,
          stdout: r.stdout
        }));
        setTestResults(formattedResults);
      }
    } catch (error: any) {
      setSubmissionStatus('failed');
      toast({ title: "Submission error", description: error.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    const starterCode = problem.starterCode[currentLanguage || 'javascript'] || '';
    setCurrentCode(starterCode);
    toast({ title: "Code Reset" });
  };

  const handleTestCaseChange = (index: number, newInput: string) => {
    const updated = [...localTestCases];
    updated[index] = { ...updated[index], input: newInput };
    setLocalTestCases(updated);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      <Navbar />
      {showConfetti && <Confetti />}
      <XPGainAnimation xp={xpGained} show={showXpAnimation} onComplete={hideXpAnimation} />
      
      <main className="flex-1 pt-12 flex flex-col h-screen">
        {/* Top Header */}
        <div className="bg-card border-b border-border px-4 py-2 flex items-center justify-between shrink-0 h-14">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dsa-arena')} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium border-l border-border pl-3">{problem.title}</span>
            <Badge variant="outline" className={cn('text-[10px] h-5', config.color, config.bg, config.border)}>
              {problem.difficulty.toUpperCase()}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-gaming-xp font-medium bg-gaming-xp/10 px-2 py-1 rounded">
              <Zap className="w-3 h-3" /> {problem.xpReward} XP
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleReset}>
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Reset Code</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <ResizablePanelGroup direction="horizontal" className="flex-1">
          {/* Left: Problem Details */}
          <ResizablePanel defaultSize={40} minSize={20} className="bg-card border-r border-border">
            <div className="h-full overflow-y-auto p-6 space-y-8 custom-scrollbar">
              <Tabs defaultValue="description">
                <TabsList className="mb-4">
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="hints">Hints</TabsTrigger>
                </TabsList>

                <TabsContent value="description" className="space-y-6">
                  <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {problem.description}
                  </div>

                  {problem.examples && (
                    <div className="space-y-4 pt-4">
                      <h3 className="font-semibold text-foreground border-b border-border pb-2">Examples</h3>
                      {problem.examples.map((ex, i) => (
                        <div key={i} className="bg-muted/30 rounded-lg p-3 border border-border font-mono text-xs space-y-2">
                          <p><span className="text-muted-foreground">Input: </span>{ex.input}</p>
                          <p><span className="text-muted-foreground">Output: </span>{ex.output}</p>
                          {ex.explanation && <p className="pt-2 border-t border-border/50 text-muted-foreground italic">{ex.explanation}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {problem.constraints && (
                    <div className="space-y-2">
                      <h3 className="font-semibold text-foreground">Constraints:</h3>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                        {problem.constraints.map((c, i) => <li key={i}>{c}</li>)}
                      </ul>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="hints" className="space-y-4">
                  <div className="space-y-3">
                    {problem.hints.map((hint, i) => (
                      <div key={i} className="flex gap-3 text-sm text-muted-foreground bg-muted/20 p-3 rounded-lg border border-border/50">
                        <Lightbulb className="w-4 h-4 text-gaming-xp shrink-0 mt-0.5" />
                        <p>{hint}</p>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Right: Code Editor & Console */}
          <ResizablePanel defaultSize={60} minSize={30}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={consoleExpanded ? 60 : 100} minSize={30}>
                <div className="flex flex-col h-full bg-background">
                  <div className="flex items-center justify-between px-4 py-2 bg-muted/20 border-b border-border shrink-0">
                    <Select value={currentLanguage} onValueChange={(v: any) => setCurrentLanguage(v)}>
                      <SelectTrigger className="h-8 w-32 text-xs bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="cpp">C++</SelectItem>
                        <SelectItem value="java">Java</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" onClick={handleRun} disabled={isRunning || isSubmitting}>
                        {isRunning ? <Clock className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                        Run
                      </Button>
                      <Button size="sm" className="h-8 gap-1.5 text-xs bg-gaming-success hover:bg-gaming-success/90 text-background font-bold shadow-lg" onClick={handleSubmit} disabled={isRunning || isSubmitting}>
                        {isSubmitting ? <Clock className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Submit
                      </Button>
                    </div>
                  </div>

                  <div className="flex-1 relative overflow-hidden">
                    <CodeEditor code={currentCode} onChange={setCurrentCode} language={currentLanguage === 'cpp' ? 'cpp' : currentLanguage === 'java' ? 'java' : currentLanguage === 'python' ? 'python' : 'javascript'} />
                  </div>
                </div>
              </ResizablePanel>

              {consoleExpanded && (
                <>
                  <ResizableHandle withHandle />
                  <ResizablePanel defaultSize={40} minSize={5}>
                    <div className="h-full bg-card flex flex-col overflow-hidden">
                      <div className="flex items-center justify-between px-4 h-10 border-b border-border shrink-0 bg-muted/40">
                         <div className="flex items-center gap-2">
                           <Terminal className="w-4 h-4 text-muted-foreground" />
                           <span className="text-xs font-bold text-foreground">CONSOLE</span>
                         </div>
                         <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setConsoleExpanded(false)}>
                           <ChevronDown className="w-4 h-4" />
                         </Button>
                      </div>
                      <div className="flex-1 relative">
                        <TestCasePanel
                          testCases={localTestCases}
                          results={testResults}
                          isRunning={isRunning || isSubmitting}
                          activeTestIndex={activeTestIndex}
                          onSelectTest={setActiveTestIndex}
                          onInputChange={handleTestCaseChange}
                          activeTab={consoleTab}
                          onTabChange={setConsoleTab}
                        />
                      </div>
                    </div>
                  </ResizablePanel>
                </>
              )}

              {!consoleExpanded && (
                <div className="absolute bottom-4 right-4 z-50">
                  <Button variant="outline" size="sm" className="gap-2 bg-card shadow-lg" onClick={() => setConsoleExpanded(true)}>
                    <Terminal className="w-4 h-4" /> Console <ChevronUp className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>

      <ShareResultModal 
        isOpen={showShare} 
        onClose={() => setShowShare(false)} 
        data={{ type: 'problem', title: problem.title, xp: problem.xpReward, bp: problem.bpReward, streak: 1 }} 
      />
    </div>
  );
}

