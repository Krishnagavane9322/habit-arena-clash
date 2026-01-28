import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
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
import { languageMetadata } from '@/data/codingData';
import { useCodingStore } from '@/stores/codingStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const difficultyConfig = {
  easy: { color: 'text-gaming-success', bg: 'bg-gaming-success/10', border: 'border-gaming-success/30' },
  medium: { color: 'text-gaming-xp', bg: 'bg-gaming-xp/10', border: 'border-gaming-xp/30' },
  hard: { color: 'text-gaming-hp', bg: 'bg-gaming-hp/10', border: 'border-gaming-hp/30' },
};

export default function CodingProblemPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [expandedExample, setExpandedExample] = useState<number | null>(0);
  const [activeTestIndex, setActiveTestIndex] = useState(0);
  const [consoleExpanded, setConsoleExpanded] = useState(true);
  const [consoleTab, setConsoleTab] = useState('testcase');
  const [localTestCases, setLocalTestCases] = useState<{ input: string, expected: string }[]>([]);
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

  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  // Fetch problem from backend
  const { data: problem, isLoading, error } = useQuery({
    queryKey: ['coding-problem', id],
    queryFn: async () => {
      if (!id) throw new Error('No problem ID provided');
      const response = await api.get(`/coding/problems/${id}`);
      return response.data.problem;
    },
    enabled: !!id,
  });

  // Initialize code when problem or language changes
  useEffect(() => {
    if (problem) {
      // Set current language from problem if not already set or mismatched
      if (problem.language && currentLanguage !== problem.language) {
        setCurrentLanguage(problem.language);
      }
      
      let starterCode = '';
      if (typeof problem.starterCode === 'string') {
        starterCode = problem.starterCode;
      } else if (problem.starterCode && typeof problem.starterCode === 'object') {
        starterCode = (problem.starterCode as any)[currentLanguage || problem.language] || '';
      }
      
      if (starterCode && !currentCode) {
        setCurrentCode(starterCode);
        resetProblemState();
      }

      // Initialize local test cases
      if (problem.testCases && localTestCases.length === 0) {
        setLocalTestCases(problem.testCases.filter((t: any) => !t.isHidden).map((t: any) => ({
          input: t.input,
          expected: t.expected || t.expectedOutput
        })));
      }
    }
  }, [problem, currentLanguage, setCurrentLanguage, setCurrentCode, resetProblemState, currentCode, localTestCases.length]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading problem...</p>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Problem not found</h1>
          <Link to="/coding">
            <Button>Back to Coding Arena</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Get difficulty config
  const diff = (problem?.difficulty || 'easy').toLowerCase() as keyof typeof difficultyConfig;
  const config = difficultyConfig[diff] || difficultyConfig.easy;

  const handleRun = async () => {
    setIsRunning(true);
    setTestResults([]);
    setConsoleExpanded(true); // Open console when running
    
    if (!currentCode.trim()) {
      toast({
        title: "No code to run",
        description: "Please write some code first",
        variant: "destructive",
      });
      setIsRunning(false);
      return;
    }
    
    try {
      const response = await api.post(`/coding/problems/${id}/run`, {
        code: currentCode,
        language: currentLanguage,
        testCases: localTestCases // Send local test cases
      });
      
      const { testResults: results, passedTests, totalTests } = response.data;
      
      const formattedResults: TestResult[] = results.map((r: any) => ({
        input: r.input,
        expected: r.expectedOutput,
        actual: r.actualOutput,
        passed: r.passed,
        executionTime: r.executionTime,
        error: r.error
      }));
      
      setTestResults(formattedResults);
      setConsoleTab('result'); // Switch to result tab
      
      if (passedTests === totalTests) {
        toast({
          title: "All test cases passed!",
          description: "Click Submit to earn XP",
        });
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
    setConsoleExpanded(true); // Open console when submitting
    
    try {
      const response = await api.post(`/coding/problems/${id}/submit`, {
        code: currentCode,
        language: currentLanguage
      });
      
      const { success, status, xpEarned, isFirstSolve, testResults: serverResults } = response.data;
      
      if (success && status === 'accepted') {
        setSubmissionStatus('success');
        setConsoleTab('result');
        setShowConfetti(true);
        if (isFirstSolve) triggerXpGain(xpEarned);
        
        // Show share modal after a delay
        setTimeout(() => setShowShare(true), 1500);

        if (serverResults && serverResults.length > 0) {
          const formattedResults: TestResult[] = serverResults.map((r: any) => ({
            input: r.input,
            expected: r.expectedOutput,
            actual: r.actualOutput,
            passed: r.passed,
            executionTime: r.executionTime,
            error: r.error
          }));
          setTestResults(formattedResults);
        }
      } else {
        setSubmissionStatus('failed');
        setConsoleTab('result');
        if (serverResults) {
          const formattedResults: TestResult[] = serverResults.map((r: any) => ({
            input: r.input,
            expected: r.expectedOutput,
            actual: r.actualOutput,
            passed: r.passed,
            executionTime: r.executionTime,
            error: r.error
          }));
          setTestResults(formattedResults);
        }
      }
    } catch (error: any) {
      setSubmissionStatus('failed');
      toast({
        title: "Submission failed",
        description: error.response?.data?.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    let starterCode = '';
    if (typeof problem.starterCode === 'string') {
      starterCode = problem.starterCode;
    } else if (problem.starterCode && typeof problem.starterCode === 'object') {
      starterCode = (problem.starterCode as any)[currentLanguage || problem.language] || '';
    }
    setCurrentCode(starterCode);
    toast({
      title: "Code Reset",
      description: "Editor has been reset to starter code.",
    });
  };

  const handleTestCaseChange = (index: number, newInput: string) => {
    const updated = [...localTestCases];
    updated[index] = { ...updated[index], input: newInput };
    setLocalTestCases(updated);
  };

  const getLanguageMode = (lang: string) => {
    switch (lang) {
      case 'cpp': return 'cpp';
      case 'java': return 'java';
      case 'python': return 'python';
      case 'javascript': return 'javascript';
      default: return 'javascript';
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      <Navbar />
      
      {showConfetti && <Confetti />}
      
      <XPGainAnimation 
        xp={xpGained} 
        show={showXpAnimation} 
        onComplete={hideXpAnimation}
      />
      
      <main className="flex-1 pt-12 flex flex-col h-screen">
        {/* Top Header */}
        <div className="bg-card border-b border-border px-4 py-2 flex items-center justify-between shrink-0 h-14">
          <div className="flex items-center gap-3">
            <Link to="/coding" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <span className="text-sm font-medium border-l border-border pl-3">{problem.title}</span>
            <Badge variant="outline" className={cn('text-[10px] h-5', config.color, config.bg, config.border)}>
              {problem.difficulty}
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
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">Description</h2>
                </div>
                <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {problem.description}
                </div>
              </section>

              {problem.examples && problem.examples.length > 0 && (
                <section className="space-y-4">
                  <h3 className="font-semibold text-foreground border-b border-border pb-2">Examples</h3>
                  <div className="space-y-4">
                    {problem.examples.map((example, i) => (
                      <div key={i} className="space-y-2">
                        <p className="text-sm font-medium">Example {i + 1}:</p>
                        <div className="bg-muted/30 rounded-lg p-3 border border-border font-mono text-xs space-y-2">
                          <div>
                            <span className="text-muted-foreground">Input: </span>
                            <span className="text-foreground">{example.input}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Output: </span>
                            <span className="text-gaming-success">{example.output}</span>
                          </div>
                          {example.explanation && (
                            <div className="pt-2 border-t border-border/50 text-muted-foreground italic">
                              {example.explanation}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {problem.constraints && problem.constraints.length > 0 && (
                <section className="space-y-2">
                  <h3 className="font-semibold text-foreground">Constraints:</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                    {problem.constraints.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Right: Code Editor & Console */}
          <ResizablePanel defaultSize={60} minSize={30}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={consoleExpanded ? 65 : 100} minSize={30}>
                <div className="flex flex-col h-full bg-background">
                  {/* Editor Toolbar */}
                  <div className="flex items-center justify-between px-4 py-2 bg-muted/20 border-b border-border shrink-0">
                    <div className="flex items-center gap-2 px-3 py-1 bg-background border border-border rounded-md text-xs font-medium">
                      {languageMetadata[currentLanguage]?.icon} {languageMetadata[currentLanguage]?.name || currentLanguage}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" onClick={handleRun} disabled={isRunning || isSubmitting}>
                        {isRunning ? <Clock className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                        Run
                      </Button>
                      <Button size="sm" className="h-8 gap-1.5 text-xs bg-gaming-success hover:bg-gaming-success/90 text-background" onClick={handleSubmit} disabled={isRunning || isSubmitting}>
                        {isSubmitting ? <Clock className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Submit
                      </Button>
                    </div>
                  </div>

                  {/* Editor */}
                  <div className="flex-1 relative overflow-hidden">
                    <CodeEditor
                      code={currentCode}
                      onChange={setCurrentCode}
                      language={getLanguageMode(currentLanguage)}
                    />
                  </div>
                </div>
              </ResizablePanel>

              {consoleExpanded && (
                <>
                  <ResizableHandle withHandle />
                  <ResizablePanel defaultSize={35} minSize={5} maxSize={80}>
                    <div className="h-full bg-card border-t border-border flex flex-col overflow-hidden">
                      <div className="flex items-center justify-between px-4 h-10 border-b border-border shrink-0 bg-muted/40">
                        <div className="flex items-center gap-2">
                          <Terminal className="w-4 h-4 text-muted-foreground" />
                          <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Console</span>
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
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2 bg-card shadow-lg hover:bg-muted"
                    onClick={() => setConsoleExpanded(true)}
                  >
                    <Terminal className="w-4 h-4" />
                    Console
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>

      {problem && (
        <ShareResultModal 
          isOpen={showShare} 
          onClose={() => setShowShare(false)} 
          data={{ 
            type: 'problem', 
            title: problem.title, 
            xp: problem.xpReward, 
            bp: 10,
            streak: 1 
          }} 
        />
      )}
    </div>
  );
}
