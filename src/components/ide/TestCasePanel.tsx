import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TestResult {
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  executionTime?: number;
  error?: string;
}

interface TestCasePanelProps {
  testCases: { input: string; expected: string }[];
  results: TestResult[];
  isRunning: boolean;
  activeTestIndex: number;
  onSelectTest: (index: number) => void;
}

export function TestCasePanel({ 
  testCases, 
  results, 
  isRunning, 
  activeTestIndex,
  onSelectTest 
}: TestCasePanelProps) {
  const activeResult = results[activeTestIndex];
  const activeTestCase = testCases[activeTestIndex];

  return (
    <div className="bg-muted/30 rounded-lg border border-border overflow-hidden">
      {/* Test Case Tabs */}
      <div className="flex items-center gap-1 p-2 border-b border-border bg-muted/50 overflow-x-auto">
        {testCases.map((_, index) => {
          const result = results[index];
          const isPassed = result?.passed;
          const hasRun = result !== undefined;

          return (
            <button
              key={index}
              onClick={() => onSelectTest(index)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors whitespace-nowrap',
                activeTestIndex === index 
                  ? 'bg-background text-foreground' 
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {isRunning ? (
                <Clock className="w-3.5 h-3.5 animate-spin" />
              ) : hasRun ? (
                isPassed ? (
                  <CheckCircle className="w-3.5 h-3.5 text-gaming-success" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-gaming-hp" />
                )
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              Case {index + 1}
            </button>
          );
        })}
      </div>

      {/* Test Case Details */}
      <div className="p-4 space-y-4">
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Input:</p>
          <pre className="bg-background rounded-md p-3 text-sm font-mono text-foreground overflow-x-auto">
            {activeTestCase?.input}
          </pre>
        </div>

        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Expected Output:</p>
          <pre className="bg-background rounded-md p-3 text-sm font-mono text-gaming-success overflow-x-auto">
            {activeTestCase?.expected}
          </pre>
        </div>

        {activeResult && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs font-medium text-muted-foreground mb-1">Your Output:</p>
            <pre className={cn(
              'rounded-md p-3 text-sm font-mono overflow-x-auto',
              activeResult.passed 
                ? 'bg-gaming-success/10 text-gaming-success border border-gaming-success/30' 
                : 'bg-gaming-hp/10 text-gaming-hp border border-gaming-hp/30'
            )}>
              {activeResult.actual || '(no output)'}
            </pre>
            
            {activeResult.error && (
              <div className="mt-3 p-3 bg-destructive/10 border border-destructive/30 rounded-md">
                <p className="text-xs font-semibold text-destructive mb-1">Error:</p>
                <p className="text-sm text-destructive font-mono whitespace-pre-wrap">{activeResult.error}</p>
              </div>
            )}
            
            {activeResult.executionTime && (
              <p className="text-xs text-muted-foreground mt-2">
                Execution time: {activeResult.executionTime}ms
              </p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
