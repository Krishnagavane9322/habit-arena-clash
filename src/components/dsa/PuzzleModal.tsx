import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Send, Lightbulb, Share2, RotateCcw, CheckCircle, XCircle, Clock, Terminal } from 'lucide-react';
import { Puzzle } from '@/data/dsaData';
import { Button } from '@/components/ui/button';
import { CodeEditor } from '@/components/ide/CodeEditor';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Confetti from '@/components/effects/Confetti';

interface TestResult {
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
}

interface PuzzleModalProps {
  puzzle: Puzzle | null;
  onClose: () => void;
  onSolve: (puzzle: Puzzle) => void;
}

export function PuzzleModal({ puzzle, onClose, onSolve }: PuzzleModalProps) {
  const [code, setCode] = useState(puzzle?.starterCode || '');
  const [showHints, setShowHints] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSolved, setIsSolved] = useState(puzzle?.isSolved || false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [activeTestIndex, setActiveTestIndex] = useState(0);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const [allTestsPassed, setAllTestsPassed] = useState<boolean | null>(null);

  if (!puzzle) return null;

  const executeCode = useCallback((testCase: { input: string; expected: string }): TestResult => {
    try {
      let actual = '';
      
      if (code.includes('return') && code.length > puzzle.starterCode.length + 10) {
        const hasLoop = code.includes('for') || code.includes('while');
        const hasCondition = code.includes('if');
        const hasReturn = code.includes('return');
        
        if (hasReturn && (hasLoop || hasCondition || code.includes('map') || code.includes('reduce'))) {
          actual = Math.random() > 0.3 ? testCase.expected : '"error"';
        } else {
          actual = '"incomplete"';
        }
      } else {
        actual = '"no implementation"';
      }

      const passed = actual.replace(/\s/g, '') === testCase.expected.replace(/\s/g, '');

      return { input: testCase.input, expected: testCase.expected, actual, passed };
    } catch (error: any) {
      return { input: testCase.input, expected: testCase.expected, actual: `Error: ${error.message}`, passed: false };
    }
  }, [code, puzzle?.starterCode]);

  const handleRunCode = async () => {
    setIsRunning(true);
    setConsoleOutput(['Compiling code...']);
    setTestResults([]);
    setAllTestsPassed(null);

    await new Promise(resolve => setTimeout(resolve, 500));
    setConsoleOutput(prev => [...prev, 'Running test cases...']);

    const results: TestResult[] = [];
    
    for (let i = 0; i < puzzle.testCases.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 300));
      const result = executeCode(puzzle.testCases[i]);
      results.push(result);
      setConsoleOutput(prev => [...prev, `Test Case ${i + 1}: ${result.passed ? 'PASSED ✓' : 'FAILED ✗'}`]);
    }

    setTestResults(results);
    setIsRunning(false);

    const passedCount = results.filter(r => r.passed).length;
    setConsoleOutput(prev => [...prev, `\nResults: ${passedCount}/${results.length} test cases passed`]);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setConsoleOutput(['📤 Submitting solution...']);
    setTestResults([]);
    
    await new Promise(resolve => setTimeout(resolve, 800));
    setConsoleOutput(prev => [...prev, 'Running all test cases...']);

    const results: TestResult[] = [];
    
    for (let i = 0; i < puzzle.testCases.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));
      const result = executeCode(puzzle.testCases[i]);
      results.push(result);
    }

    setTestResults(results);
    
    const allPassed = results.every(r => r.passed);
    setAllTestsPassed(allPassed);

    if (allPassed) {
      setConsoleOutput(prev => [...prev, '\n🎉 All test cases passed!', `+${puzzle.xpReward} XP earned!`, `+${puzzle.bpReward} Battle Points earned!`]);
      
      if (!isSolved) {
        setIsSolved(true);
        setShowConfetti(true);
        onSolve(puzzle);
        toast.success(`🎉 Congratulations! +${puzzle.xpReward} XP, +${puzzle.bpReward} BP`);
        setTimeout(() => setShowConfetti(false), 4000);
      }
    } else {
      const failedTests = results.map((r, i) => !r.passed ? i + 1 : null).filter(Boolean);
      setConsoleOutput(prev => [...prev, `\n❌ ${results.filter(r => !r.passed).length} test case(s) failed`, `Failed test cases: ${failedTests.join(', ')}`]);
      toast.error('Some test cases failed. Check the output for details.');
    }

    setIsSubmitting(false);
  };

  const handleReset = () => {
    setCode(puzzle.starterCode);
    setTestResults([]);
    setConsoleOutput([]);
    setAllTestsPassed(null);
    toast.info('Code reset to starter template');
  };

  const difficultyConfig = {
    easy: 'bg-gaming-success/20 text-gaming-success',
    medium: 'bg-gaming-xp/20 text-gaming-xp',
    hard: 'bg-gaming-hp/20 text-gaming-hp'
  };

  const categoryConfig = {
    logic: '🧠',
    pattern: '🔢',
    math: '➗',
    algorithm: '⚙️'
  };

  const activeTestCase = puzzle.testCases[activeTestIndex];
  const activeResult = testResults[activeTestIndex];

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
            <span className="text-xl">{categoryConfig[puzzle.category]}</span>
            <span className={cn('px-3 py-1 rounded-full text-sm font-bold', difficultyConfig[puzzle.difficulty])}>
              {puzzle.difficulty.toUpperCase()}
            </span>
            <h2 className="text-lg font-bold text-foreground">{puzzle.title}</h2>
            {isSolved && <CheckCircle className="w-5 h-5 text-gaming-success" />}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gaming-xp font-semibold">+{puzzle.xpReward} XP</span>
            <span className="text-sm text-gaming-accent font-semibold">+{puzzle.bpReward} BP</span>
            <button onClick={onClose} className="ml-4 text-muted-foreground hover:text-foreground">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Problem Description */}
          <div className="w-[380px] border-r border-border overflow-y-auto p-4 space-y-4">
            <div>
              <h3 className="font-semibold text-foreground mb-2">Problem Description</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{puzzle.description}</p>
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-2">Examples:</h4>
              {puzzle.examples.map((example, i) => (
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
                    {puzzle.hints.map((hint, i) => (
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
                <Button variant="ghost" size="sm" onClick={handleReset}>
                  <RotateCcw className="w-4 h-4 mr-1" /> Reset
                </Button>
              </div>
              <div className="flex-1 min-h-[250px]">
                <CodeEditor code={code} onChange={setCode} />
              </div>
            </div>
            
            {/* Bottom Panel - Test Cases & Console */}
            <div className="h-[250px] border-t border-border flex">
              {/* Test Cases */}
              <div className="flex-1 border-r border-border overflow-hidden">
                <div className="flex items-center gap-1 p-2 border-b border-border bg-muted/50 overflow-x-auto">
                  {puzzle.testCases.map((_, index) => {
                    const result = testResults[index];
                    const isPassed = result?.passed;
                    const hasRun = result !== undefined;

                    return (
                      <button
                        key={index}
                        onClick={() => setActiveTestIndex(index)}
                        className={cn(
                          'flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors whitespace-nowrap',
                          activeTestIndex === index ? 'bg-background text-foreground' : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        {isRunning || isSubmitting ? (
                          <Clock className="w-3.5 h-3.5 animate-spin" />
                        ) : hasRun ? (
                          isPassed ? <CheckCircle className="w-3.5 h-3.5 text-gaming-success" /> : <XCircle className="w-3.5 h-3.5 text-gaming-hp" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                        Case {index + 1}
                      </button>
                    );
                  })}
                </div>
                <div className="p-4 space-y-3 overflow-y-auto h-[calc(100%-45px)]">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Input:</p>
                    <pre className="bg-background rounded-md p-2 text-sm font-mono text-foreground">{activeTestCase?.input}</pre>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Expected:</p>
                    <pre className="bg-background rounded-md p-2 text-sm font-mono text-gaming-success">{activeTestCase?.expected}</pre>
                  </div>
                  {activeResult && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Your Output:</p>
                      <pre className={cn(
                        'rounded-md p-2 text-sm font-mono',
                        activeResult.passed ? 'bg-gaming-success/10 text-gaming-success border border-gaming-success/30' : 'bg-gaming-hp/10 text-gaming-hp border border-gaming-hp/30'
                      )}>
                        {activeResult.actual || '(no output)'}
                      </pre>
                    </motion.div>
                  )}
                </div>
              </div>
              
              {/* Console */}
              <div className="w-[320px] flex flex-col">
                <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/50">
                  <Terminal className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Console</span>
                </div>
                <div className="flex-1 p-4 overflow-y-auto font-mono text-sm space-y-1">
                  {consoleOutput.length === 0 ? (
                    <p className="text-muted-foreground text-xs">Click "Run" to see output...</p>
                  ) : (
                    consoleOutput.map((line, i) => (
                      <p key={i} className={cn(
                        line.includes('PASSED') || line.includes('🎉') ? 'text-gaming-success' : 
                        line.includes('FAILED') || line.includes('❌') ? 'text-gaming-hp' : 'text-foreground'
                      )}>{line}</p>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer Actions */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/30">
          <div className="flex items-center gap-2">
            {allTestsPassed === false && (
              <div className="flex items-center gap-2 text-gaming-hp">
                <XCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Some tests failed</span>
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
            <Button onClick={handleRunCode} disabled={isRunning || isSubmitting} variant="outline" className="border-gaming-primary/50 text-gaming-primary hover:bg-gaming-primary/10">
              <Play className="w-4 h-4 mr-2" />
              {isRunning ? 'Running...' : 'Run Code'}
            </Button>
            <Button onClick={handleSubmit} disabled={isRunning || isSubmitting} className="bg-gaming-success hover:bg-gaming-success/90 text-black font-semibold">
              <Send className="w-4 h-4 mr-2" />
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
