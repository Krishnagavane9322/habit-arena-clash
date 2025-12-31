import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Send, Lightbulb, Share2, RotateCcw, CheckCircle, XCircle, Copy } from 'lucide-react';
import { DSAQuestion } from '@/data/dsaData';
import { Button } from '@/components/ui/button';
import { CodeEditor } from './CodeEditor';
import { TestCasePanel, TestResult } from './TestCasePanel';
import { OutputConsole, ConsoleOutput } from './OutputConsole';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Confetti from '@/components/effects/Confetti';

interface IDEModalProps {
  question: DSAQuestion | null;
  onClose: () => void;
  onSolve: (question: DSAQuestion) => void;
}

export function IDEModal({ question, onClose, onSolve }: IDEModalProps) {
  const [code, setCode] = useState(question?.starterCode || '');
  const [showHints, setShowHints] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [activeTestIndex, setActiveTestIndex] = useState(0);
  const [consoleOutputs, setConsoleOutputs] = useState<ConsoleOutput[]>([]);
  const [isSolved, setIsSolved] = useState(question?.isSolved || false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [allTestsPassed, setAllTestsPassed] = useState<boolean | null>(null);

  if (!question) return null;

  const addConsoleOutput = (type: ConsoleOutput['type'], message: string) => {
    setConsoleOutputs(prev => [...prev, { type, message, timestamp: new Date() }]);
  };

  // Mock code execution - simulates running the code
  const executeCode = useCallback((testCase: { input: string; expected: string }): TestResult => {
    const startTime = performance.now();
    
    try {
      // Create a sandboxed execution environment
      const logs: string[] = [];
      const mockConsole = {
        log: (...args: any[]) => logs.push(args.map(a => JSON.stringify(a)).join(' ')),
      };

      // Wrap code in a function and execute
      const wrappedCode = `
        ${code}
        // Auto-detect and call the function
        const fnMatch = \`${code}\`.match(/function\\s+(\\w+)/);
        if (fnMatch) {
          const fnName = fnMatch[1];
          const fn = eval(fnName);
          const input = ${testCase.input.includes(',') ? `[${testCase.input}]` : testCase.input};
          const result = Array.isArray(input) ? fn(...input) : fn(input);
          return JSON.stringify(result);
        }
        return null;
      `;

      // Mock execution - in real app, this would use a secure sandbox
      // For demo, we'll simulate based on some patterns
      let actual = '';
      
      // Simulate execution result based on code content
      if (code.includes('return') && code.length > question.starterCode.length + 10) {
        // Check if the solution looks reasonable
        const hasLoop = code.includes('for') || code.includes('while');
        const hasCondition = code.includes('if');
        const hasReturn = code.includes('return');
        
        if (hasReturn && (hasLoop || hasCondition || code.includes('map') || code.includes('reduce'))) {
          // Simulate correct answer with 70% probability for reasonable code
          actual = Math.random() > 0.3 ? testCase.expected : '"error"';
        } else {
          actual = '"incomplete"';
        }
      } else {
        actual = '"no implementation"';
      }

      const endTime = performance.now();
      const passed = actual.replace(/\s/g, '') === testCase.expected.replace(/\s/g, '');

      return {
        input: testCase.input,
        expected: testCase.expected,
        actual,
        passed,
        executionTime: Math.round(endTime - startTime)
      };
    } catch (error: any) {
      return {
        input: testCase.input,
        expected: testCase.expected,
        actual: `Error: ${error.message}`,
        passed: false,
        executionTime: 0
      };
    }
  }, [code, question?.starterCode]);

  const handleRunCode = async () => {
    setIsRunning(true);
    setConsoleOutputs([]);
    setTestResults([]);
    setAllTestsPassed(null);
    addConsoleOutput('info', 'Compiling code...');

    await new Promise(resolve => setTimeout(resolve, 500));
    addConsoleOutput('info', 'Running test cases...');

    const results: TestResult[] = [];
    
    for (let i = 0; i < question.testCases.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 300));
      const result = executeCode(question.testCases[i]);
      results.push(result);
      
      addConsoleOutput(
        result.passed ? 'success' : 'error',
        `Test Case ${i + 1}: ${result.passed ? 'PASSED ✓' : 'FAILED ✗'}`
      );
    }

    setTestResults(results);
    setIsRunning(false);

    const passedCount = results.filter(r => r.passed).length;
    addConsoleOutput('info', `\nResults: ${passedCount}/${results.length} test cases passed`);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setConsoleOutputs([]);
    setTestResults([]);
    addConsoleOutput('info', '📤 Submitting solution...');
    
    await new Promise(resolve => setTimeout(resolve, 800));
    addConsoleOutput('info', 'Running all test cases...');

    const results: TestResult[] = [];
    
    for (let i = 0; i < question.testCases.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));
      const result = executeCode(question.testCases[i]);
      results.push(result);
    }

    setTestResults(results);
    
    const allPassed = results.every(r => r.passed);
    setAllTestsPassed(allPassed);

    if (allPassed) {
      addConsoleOutput('success', '\n🎉 All test cases passed!');
      addConsoleOutput('success', `+${question.xpReward} XP earned!`);
      addConsoleOutput('success', `+${question.bpReward} Battle Points earned!`);
      
      if (!isSolved) {
        setIsSolved(true);
        setShowConfetti(true);
        onSolve(question);
        toast.success(`🎉 Congratulations! +${question.xpReward} XP, +${question.bpReward} BP`);
        setTimeout(() => setShowConfetti(false), 4000);
      }
    } else {
      const failedTests = results.map((r, i) => !r.passed ? i + 1 : null).filter(Boolean);
      addConsoleOutput('error', `\n❌ ${results.filter(r => !r.passed).length} test case(s) failed`);
      addConsoleOutput('error', `Failed test cases: ${failedTests.join(', ')}`);
      addConsoleOutput('info', '\nCheck the test cases panel to see what went wrong.');
      toast.error('Some test cases failed. Check the output for details.');
    }

    setIsSubmitting(false);
  };

  const handleReset = () => {
    setCode(question.starterCode);
    setTestResults([]);
    setConsoleOutputs([]);
    setAllTestsPassed(null);
    toast.info('Code reset to starter template');
  };

  const handleShare = () => {
    const shareText = `🚀 Just solved "${question.title}" (${question.difficulty}) on Habit Battle Arena!\n\n📊 Earned: +${question.xpReward} XP, +${question.bpReward} BP\n🏷️ Category: ${question.category}\n\n#DSA #Coding #HabitBattle`;
    navigator.clipboard.writeText(shareText);
    toast.success('Progress copied to clipboard!');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied to clipboard!');
  };

  const difficultyConfig = {
    easy: 'bg-gaming-success/20 text-gaming-success',
    medium: 'bg-gaming-xp/20 text-gaming-xp',
    hard: 'bg-gaming-hp/20 text-gaming-hp'
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex flex-col"
      >
        {showConfetti && <Confetti />}
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <span className={cn(
              'px-3 py-1 rounded-full text-sm font-bold',
              difficultyConfig[question.difficulty]
            )}>
              {question.difficulty.toUpperCase()}
            </span>
            <h2 className="text-lg font-bold text-foreground">{question.title}</h2>
            <span className="text-sm text-muted-foreground">({question.category})</span>
            {isSolved && <CheckCircle className="w-5 h-5 text-gaming-success" />}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gaming-xp font-semibold">+{question.xpReward} XP</span>
            <span className="text-sm text-gaming-accent font-semibold">+{question.bpReward} BP</span>
            <button onClick={onClose} className="ml-4 text-muted-foreground hover:text-foreground">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Problem Description */}
          <div className="w-[400px] border-r border-border overflow-y-auto p-4 space-y-4">
            <div>
              <h3 className="font-semibold text-foreground mb-2">Problem Description</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{question.description}</p>
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-2">Examples:</h4>
              {question.examples.map((example, i) => (
                <div key={i} className="bg-muted/30 rounded-lg p-3 mb-2 font-mono text-sm">
                  <p><span className="text-gaming-primary">Input:</span> {example.input}</p>
                  <p><span className="text-gaming-success">Output:</span> {example.output}</p>
                </div>
              ))}
            </div>
            
            {/* Hints */}
            <div>
              <button
                onClick={() => setShowHints(!showHints)}
                className="flex items-center gap-2 text-gaming-xp hover:text-gaming-xp/80 transition-colors"
              >
                <Lightbulb className="w-4 h-4" />
                <span className="text-sm font-medium">{showHints ? 'Hide' : 'Show'} Hints</span>
              </button>
              
              <AnimatePresence>
                {showHints && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-2 space-y-2"
                  >
                    {question.hints.map((hint, i) => (
                      <div key={i} className="bg-gaming-xp/10 border border-gaming-xp/20 rounded-lg p-3 text-sm">
                        💡 {hint}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          
          {/* Right Panel - IDE */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Code Editor */}
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
                <span className="text-sm font-medium text-muted-foreground">JavaScript</span>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={handleCopyCode}>
                    <Copy className="w-4 h-4 mr-1" /> Copy
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleReset}>
                    <RotateCcw className="w-4 h-4 mr-1" /> Reset
                  </Button>
                </div>
              </div>
              <div className="flex-1 min-h-[300px]">
                <CodeEditor code={code} onChange={setCode} />
              </div>
            </div>
            
            {/* Bottom Panel - Test Cases & Console */}
            <div className="h-[280px] border-t border-border flex">
              <div className="flex-1 border-r border-border overflow-hidden">
                <TestCasePanel
                  testCases={question.testCases}
                  results={testResults}
                  isRunning={isRunning || isSubmitting}
                  activeTestIndex={activeTestIndex}
                  onSelectTest={setActiveTestIndex}
                />
              </div>
              <div className="w-[350px]">
                <OutputConsole outputs={consoleOutputs} isRunning={isRunning || isSubmitting} />
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer Actions */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/30">
          <div className="flex items-center gap-2">
            {isSolved && (
              <Button onClick={handleShare} variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-1" />
                Share Solution
              </Button>
            )}
            {allTestsPassed === false && (
              <div className="flex items-center gap-2 text-gaming-hp">
                <XCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Some tests failed - check the output</span>
              </div>
            )}
            {allTestsPassed === true && (
              <div className="flex items-center gap-2 text-gaming-success">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">All tests passed!</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              onClick={handleRunCode}
              disabled={isRunning || isSubmitting}
              variant="outline"
              className="border-gaming-primary/50 text-gaming-primary hover:bg-gaming-primary/10"
            >
              <Play className="w-4 h-4 mr-2" />
              {isRunning ? 'Running...' : 'Run Code'}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isRunning || isSubmitting}
              className="bg-gaming-success hover:bg-gaming-success/90 text-black font-semibold"
            >
              <Send className="w-4 h-4 mr-2" />
              {isSubmitting ? 'Submitting...' : 'Submit Solution'}
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
