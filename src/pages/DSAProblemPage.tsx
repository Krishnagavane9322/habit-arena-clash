import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Play, Send, Lightbulb, Clock, Trophy, Zap, CheckCircle, XCircle } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CodeEditor } from '@/components/ide/CodeEditor';
import { AIFeedbackPanel } from '@/components/arena/AIFeedbackPanel';
import { ShareResultModal } from '@/components/arena/ShareResultModal';
import { Confetti } from '@/components/effects/Confetti';
import { arenaProblems, mockAIFeedback } from '@/data/arenaData';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type TestResult = { input: string; expected: string; actual: string; passed: boolean };

export default function DSAProblemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const problem = arenaProblems.find(p => p.id === id) || arenaProblems[0];

  const [language, setLanguage] = useState<'javascript' | 'python' | 'cpp' | 'java'>('javascript');
  const [code, setCode] = useState(problem.starterCode[language]);
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [showHints, setShowHints] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<typeof mockAIFeedback | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  const handleLanguageChange = (lang: 'javascript' | 'python' | 'cpp' | 'java') => {
    setLanguage(lang);
    setCode(problem.starterCode[lang]);
  };

  const runCode = () => {
    setIsRunning(true);
    setTestResults([]);
    
    setTimeout(() => {
      const results: TestResult[] = problem.testCases.filter(tc => !tc.isHidden).map(tc => ({
        input: tc.input,
        expected: tc.expected,
        actual: tc.expected,
        passed: Math.random() > 0.3
      }));
      setTestResults(results);
      setIsRunning(false);
      setActiveTab('testcases');
    }, 1500);
  };

  const submitCode = () => {
    setIsRunning(true);
    
    setTimeout(() => {
      const allPassed = Math.random() > 0.4;
      const results: TestResult[] = problem.testCases.map(tc => ({
        input: tc.input,
        expected: tc.expected,
        actual: tc.expected,
        passed: allPassed
      }));
      setTestResults(results);
      setAiFeedback(mockAIFeedback);
      setIsRunning(false);
      setActiveTab('testcases');

      if (allPassed) {
        setShowConfetti(true);
        toast({ title: "🎉 Problem Solved!", description: `+${problem.xpReward} XP earned!` });
        setTimeout(() => setShowShare(true), 1500);
      } else {
        toast({ title: "❌ Some tests failed", description: "Check the results and try again.", variant: "destructive" });
      }
    }, 2000);
  };

  const difficultyColors = {
    easy: 'bg-gaming-success/20 text-gaming-success',
    medium: 'bg-gaming-xp/20 text-gaming-xp',
    hard: 'bg-gaming-hp/20 text-gaming-hp'
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {showConfetti && <Confetti />}
      
      <main className="container mx-auto px-4 pt-20 pb-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" onClick={() => navigate('/dsa-arena')}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Arena
          </Button>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{problem.timeLimit} min</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gaming-xp">
              <Zap className="w-4 h-4" />
              <span>{problem.xpReward} XP</span>
            </div>
          </div>
        </div>

        {/* Main Layout */}
        <div className="grid lg:grid-cols-2 gap-6 h-[calc(100vh-160px)]">
          {/* Left Panel - Problem Description */}
          <div className="gaming-card p-6 overflow-y-auto">
            <div className="flex items-center gap-3 mb-4">
              <h1 className="font-display text-2xl font-bold text-foreground">{problem.title}</h1>
              <Badge className={difficultyColors[problem.difficulty]}>{problem.difficulty.toUpperCase()}</Badge>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="testcases">Test Cases {testResults.length > 0 && `(${testResults.filter(r => r.passed).length}/${testResults.length})`}</TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="space-y-6">
                <div className="prose prose-invert max-w-none">
                  <p className="text-foreground whitespace-pre-wrap">{problem.description}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-foreground mb-2">Examples</h3>
                  {problem.examples.map((ex, i) => (
                    <div key={i} className="p-4 rounded-lg bg-muted/50 mb-3 font-mono text-sm">
                      <p className="text-muted-foreground">Input: <span className="text-foreground">{ex.input}</span></p>
                      <p className="text-muted-foreground">Output: <span className="text-gaming-success">{ex.output}</span></p>
                      {ex.explanation && <p className="text-muted-foreground mt-2 text-xs">{ex.explanation}</p>}
                    </div>
                  ))}
                </div>

                <Button variant="outline" size="sm" onClick={() => setShowHints(!showHints)}>
                  <Lightbulb className="w-4 h-4 mr-2" /> {showHints ? 'Hide Hints' : 'Show Hints'}
                </Button>
                {showHints && (
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {problem.hints.map((hint, i) => <li key={i}>💡 {hint}</li>)}
                  </ul>
                )}
              </TabsContent>

              <TabsContent value="testcases" className="space-y-3">
                {testResults.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Run your code to see test results</p>
                ) : (
                  testResults.map((result, i) => (
                    <div key={i} className={cn("p-4 rounded-lg border", result.passed ? "border-gaming-success/30 bg-gaming-success/10" : "border-gaming-hp/30 bg-gaming-hp/10")}>
                      <div className="flex items-center gap-2 mb-2">
                        {result.passed ? <CheckCircle className="w-5 h-5 text-gaming-success" /> : <XCircle className="w-5 h-5 text-gaming-hp" />}
                        <span className="font-medium text-foreground">Test Case {i + 1}</span>
                      </div>
                      <p className="text-xs font-mono text-muted-foreground">Input: {result.input}</p>
                      <p className="text-xs font-mono text-muted-foreground">Expected: {result.expected}</p>
                    </div>
                  ))
                )}
                {aiFeedback && <AIFeedbackPanel feedback={aiFeedback} />}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Panel - Code Editor */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <Select value={language} onValueChange={(v: any) => handleLanguageChange(v)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="cpp">C++</SelectItem>
                  <SelectItem value="java">Java</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Button variant="outline" onClick={runCode} disabled={isRunning}>
                  <Play className="w-4 h-4 mr-2" /> Run
                </Button>
                <Button variant="gaming" onClick={submitCode} disabled={isRunning}>
                  <Send className="w-4 h-4 mr-2" /> Submit
                </Button>
              </div>
            </div>

            <div className="flex-1 min-h-[400px]">
              <CodeEditor code={code} onChange={setCode} language={language === 'cpp' ? 'cpp' : language === 'java' ? 'java' : language === 'python' ? 'python' : 'javascript'} />
            </div>
          </div>
        </div>
      </main>

      <ShareResultModal 
        isOpen={showShare} 
        onClose={() => setShowShare(false)} 
        data={{ type: 'problem', title: problem.title, xp: problem.xpReward, bp: problem.bpReward, streak: 12 }} 
      />
    </div>
  );
}
