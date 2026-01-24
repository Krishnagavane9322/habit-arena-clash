import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Play, Send, ChevronDown, ChevronUp, 
  Zap, Clock, CheckCircle, XCircle, Lightbulb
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
import { CodeEditor } from '@/components/ide/CodeEditor';
import { TestCasePanel, TestResult } from '@/components/ide/TestCasePanel';
import XPGainAnimation from '@/components/effects/XPGainAnimation';
import { getProblemById, codingLanguages } from '@/data/codingData';
import { useCodingStore } from '@/stores/codingStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useQueryClient } from '@tanstack/react-query';

const difficultyConfig = {
  Easy: { color: 'text-gaming-success', bg: 'bg-gaming-success/10', border: 'border-gaming-success/30' },
  Medium: { color: 'text-gaming-xp', bg: 'bg-gaming-xp/10', border: 'border-gaming-xp/30' },
  Hard: { color: 'text-gaming-hp', bg: 'bg-gaming-hp/10', border: 'border-gaming-hp/30' },
};

export default function CodingProblemPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [expandedExample, setExpandedExample] = useState<number | null>(0);
  const [activeTestIndex, setActiveTestIndex] = useState(0);
  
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

  const problem = getProblemById(id || '');

  // Initialize code when problem or language changes
  useEffect(() => {
    if (problem) {
      const starterCode = problem.starterCode[currentLanguage] || '';
      setCurrentCode(starterCode);
      resetProblemState();
    }
  }, [problem, currentLanguage, setCurrentCode, resetProblemState]);

  if (!problem) {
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

  const config = difficultyConfig[problem.difficulty];

  const handleRun = async () => {
    setIsRunning(true);
    setTestResults([]);
    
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
      const results: TestResult[] = [];
      
      for (const testCase of problem.testCases) {
        const startTime = performance.now();
        let actual: string;
        let passed: boolean;
        let error: string | undefined;
        
        try {
          const func = new Function('...args', `
            ${currentCode}
            if (typeof solution === 'function') {
              return solution(...args);
            } else {
              throw new Error('Function "solution" not found. Define a function named "solution".');
            }
          `);
          
          // Parse input - handle multi-line format (e.g., "[1,2,3]\n5")
          let parsedInputs;
          if (testCase.input.includes('\n')) {
            // Multi-line: split and parse each line
            const lines = testCase.input.split('\n');
            parsedInputs = lines.map(line => {
              try {
                return JSON.parse(line);
              } catch {
                // Try parsing as number
                const num = Number(line);
                return isNaN(num) ? line : num;
              }
            });
          } else {
            // Single input
            try {
              parsedInputs = [JSON.parse(testCase.input)];
            } catch {
              parsedInputs = [testCase.input];
            }
          }
          
          const result = func(...parsedInputs);
          actual = JSON.stringify(result);
          passed = testCase.expected.trim() === actual.trim();
          
          if (!passed) {
            error = `Expected: ${testCase.expected}, Got: ${actual}`;
          }
        } catch (err: any) {
          actual = 'Error';
          passed = false;
          error = err.message || 'Runtime error';
        }
        
        const endTime = performance.now();
        results.push({
          input: testCase.input,
          expected: testCase.expected,
          actual,
          passed,
          executionTime: Math.round(endTime - startTime),
          error,
        });
      }
      
      setTestResults(results);
      
      const allPassed = results.every(r => r.passed);
      if (allPassed) {
        toast({
          title: "✓ All test cases passed!",
          description: "Click Submit to earn XP",
          className: "bg-gaming-success/10 border-gaming-success/30",
        });
      } else {
        const failedCount = results.filter(r => !r.passed).length;
        toast({
          title: `❌ ${failedCount} test case(s) failed`,
          description: "Check results below",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Execution error",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setTestResults([]);
    
    try {
      // Import API
      const api = (await import('@/lib/api')).default;
      
      // Submit to backend
      const response = await api.post(`/coding/problems/${id}/submit`, {
        code: currentCode
      });
      
      const { success, xpEarned, firstSolve } = response.data;
      
      if (success && firstSolve) {
        setSubmissionStatus('success');
        triggerXpGain(xpEarned);
        toast({
          title: "🎉 All tests passed!",
          description: `You earned +${xpEarned} XP!`,
          className: "bg-gaming-success/10 border-gaming-success/30",
        });
        
        // Mock test results for UI (since backend doesn't return them yet)
        const mockResults: TestResult[] = problem.testCases.map((tc) => ({
          input: tc.input,
          expected: tc.expected,
          actual: tc.expected,
          passed: true,
          executionTime: Math.floor(Math.random() * 30) + 2,
        }));
        setTestResults(mockResults);
      } else if (success && !firstSolve) {
        setSubmissionStatus('success');
        toast({
          title: "✓ Solution submitted!",
          description: "You already solved this problem before.",
        });
      } else {
        setSubmissionStatus('failed');
        toast({
          title: "❌ Submission failed",
          description: "Please check your solution and try again.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Submission error:', error);
      setSubmissionStatus('failed');
      toast({
        title: "❌ Submission failed",
        description: error.response?.data?.message || "An error occurred. Please try again.",
        variant: "destructive",
      });
    }
    
    setIsSubmitting(false);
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
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      {/* XP Animation */}
      <XPGainAnimation 
        xp={xpGained} 
        show={showXpAnimation} 
        onComplete={hideXpAnimation}
      />
      
      <main className="flex-1 pt-16">
        {/* Top bar */}
        <div className="bg-card border-b border-border px-4 py-3">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/coding"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="font-semibold text-foreground">{problem.title}</h1>
                <div className="flex items-center gap-2 text-xs">
                  <Badge variant="outline" className={cn('text-xs', config.color, config.bg, config.border)}>
                    {problem.difficulty}
                  </Badge>
                  <span className="text-muted-foreground">{problem.topic}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gaming-xp/10 text-gaming-xp text-sm font-medium">
                <Zap className="w-4 h-4" />
                {problem.xp} XP
              </div>
            </div>
          </div>
        </div>
        
        {/* Main content - 2 column layout */}
        <div className="flex flex-col lg:flex-row h-[calc(100vh-8rem)]">
          {/* Left Panel - Problem Statement */}
          <div className="w-full lg:w-1/2 border-r border-border overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Description */}
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-3">Description</h2>
                <p className="text-muted-foreground leading-relaxed">{problem.description}</p>
              </div>
              
              {/* Constraints */}
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-3">Constraints</h2>
                <ul className="space-y-1">
                  {problem.constraints.map((constraint, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <code className="bg-muted px-1.5 py-0.5 rounded text-xs">{constraint}</code>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Input/Output Format */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-2">Input Format</h3>
                  <p className="text-sm text-muted-foreground">{problem.inputFormat}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-2">Output Format</h3>
                  <p className="text-sm text-muted-foreground">{problem.outputFormat}</p>
                </div>
              </div>
              
              {/* Examples */}
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-3">Examples</h2>
                <div className="space-y-3">
                  {problem.examples.map((example, index) => (
                    <motion.div 
                      key={index}
                      className="border border-border rounded-lg overflow-hidden"
                    >
                      <button
                        onClick={() => setExpandedExample(expandedExample === index ? null : index)}
                        className="w-full flex items-center justify-between p-3 bg-muted/50 hover:bg-muted transition-colors"
                      >
                        <span className="text-sm font-medium text-foreground">Example {index + 1}</span>
                        {expandedExample === index ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                      
                      {expandedExample === index && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="p-4 space-y-3"
                        >
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">Input:</p>
                            <pre className="bg-background rounded p-2 text-sm font-mono text-foreground">
                              {example.input}
                            </pre>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">Output:</p>
                            <pre className="bg-background rounded p-2 text-sm font-mono text-gaming-success">
                              {example.output}
                            </pre>
                          </div>
                          {example.explanation && (
                            <div className="flex items-start gap-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                              <Lightbulb className="w-4 h-4 text-primary mt-0.5" />
                              <p className="text-sm text-muted-foreground">{example.explanation}</p>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Panel - IDE */}
          <div className="w-full lg:w-1/2 flex flex-col">
            {/* Language Selector & Actions */}
            <div className="flex items-center justify-between p-3 border-b border-border bg-card">
              <Select value={currentLanguage} onValueChange={setCurrentLanguage}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  {codingLanguages.map(lang => (
                    <SelectItem key={lang.id} value={lang.id}>
                      <span className="flex items-center gap-2">
                        <span>{lang.icon}</span>
                        {lang.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRun}
                  disabled={isRunning || isSubmitting}
                  className="gap-1.5"
                >
                  {isRunning ? (
                    <Clock className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  Run
                </Button>
                <Button
                  size="sm"
                  onClick={handleSubmit}
                  disabled={isRunning || isSubmitting}
                  className={cn(
                    "gap-1.5",
                    submissionStatus === 'success' && "bg-gaming-success hover:bg-gaming-success/90"
                  )}
                >
                  {isSubmitting ? (
                    <Clock className="w-4 h-4 animate-spin" />
                  ) : submissionStatus === 'success' ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : submissionStatus === 'failed' ? (
                    <XCircle className="w-4 h-4" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Submit
                </Button>
              </div>
            </div>
            
            {/* Code Editor */}
            <div className="flex-1 min-h-0">
              <CodeEditor
                code={currentCode}
                onChange={setCurrentCode}
                language={getLanguageMode(currentLanguage)}
              />
            </div>
            
            {/* Test Case Panel */}
            <div className="h-64 border-t border-border overflow-y-auto">
              <TestCasePanel
                testCases={problem.testCases}
                results={testResults}
                isRunning={isRunning || isSubmitting}
                activeTestIndex={activeTestIndex}
                onSelectTest={setActiveTestIndex}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
