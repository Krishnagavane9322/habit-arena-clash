import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Clock, Play, AlertTriangle, Terminal, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';

export interface TestResult {
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  executionTime?: number;
  error?: string;
  status?: string;
  stdout?: string;
}

interface TestCasePanelProps {
  testCases: { input: string; expected: string }[];
  results: TestResult[];
  isRunning: boolean;
  activeTestIndex: number;
  onSelectTest: (index: number) => void;
  onInputChange?: (index: number, newInput: string) => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export function TestCasePanel({ 
  testCases, 
  results, 
  isRunning, 
  activeTestIndex,
  onSelectTest,
  onInputChange,
  activeTab = 'testcase',
  onTabChange
}: TestCasePanelProps) {
  const activeResult = results[activeTestIndex];
  const activeTestCase = testCases[activeTestIndex];

  const getStatusDisplay = () => {
    if (!activeResult) return null;
    
    if (activeResult.status === 'compilation_error') {
      return { label: 'Compilation Error', color: 'text-gaming-hp', icon: AlertTriangle };
    } else if (activeResult.status === 'runtime_error') {
      return { label: 'Runtime Error', color: 'text-gaming-hp', icon: AlertTriangle };
    } else if (activeResult.status === 'time_limit_exceeded') {
      return { label: 'Time Limit Exceeded', color: 'text-gaming-hp', icon: Clock };
    } else if (activeResult.passed) {
      return { label: 'Accepted', color: 'text-gaming-success', icon: CheckCircle };
    } else {
      return { label: 'Wrong Answer', color: 'text-gaming-hp', icon: XCircle };
    }
  };

  const status = getStatusDisplay();

  return (
    <div className="flex flex-col h-full bg-card">
      <Tabs value={activeTab} onValueChange={onTabChange} className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between px-4 border-b border-border shrink-0">
          <TabsList className="bg-transparent h-10 p-0 gap-6">
            <TabsTrigger 
              value="testcase" 
              className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none rounded-none border-b-2 border-transparent data-[state=active]:border-primary h-10 px-0 font-medium"
            >
              Testcase
            </TabsTrigger>
            <TabsTrigger 
              value="result" 
              className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none rounded-none border-b-2 border-transparent data-[state=active]:border-primary h-10 px-0 font-medium"
            >
              Result
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-4 overflow-x-hidden">
            {/* Case Selection - Visible in both tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
              {testCases.map((_, index) => {
                const result = results[index];
                const isPassed = result?.passed;
                const hasRun = result !== undefined;

                return (
                  <button
                    key={index}
                    onClick={() => onSelectTest(index)}
                    className={cn(
                      'px-4 py-1.5 rounded-lg text-xs font-semibold transition-all border shrink-0',
                      activeTestIndex === index 
                        ? 'bg-muted text-foreground border-border shadow-sm ring-1 ring-border' 
                        : 'bg-muted/30 text-muted-foreground border-transparent hover:bg-muted/50'
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      {isRunning ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                      ) : hasRun ? (
                        <div className={cn("w-1.5 h-1.5 rounded-full", isPassed ? "bg-gaming-success" : "bg-gaming-hp")} />
                      ) : null}
                      Case {index + 1}
                    </div>
                  </button>
                );
              })}
            </div>

            <TabsContent value="testcase" className="mt-0 space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-tight block">Input</label>
                  <Textarea 
                    value={activeTestCase?.input}
                    onChange={(e) => onInputChange?.(activeTestIndex, e.target.value)}
                    className="bg-muted/40 rounded-lg p-3 text-sm font-mono text-foreground border border-border/50 focus:border-primary/50 transition-colors custom-scrollbar resize-none h-24"
                    placeholder="Enter input here..."
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="result" className="mt-0">
              <AnimatePresence mode="wait">
                {isRunning ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-12 space-y-4"
                  >
                    <Clock className="w-8 h-8 text-primary animate-spin" />
                    <p className="text-sm text-muted-foreground">Running test cases...</p>
                  </motion.div>
                ) : activeResult ? (
                  <motion.div
                    key={activeTestIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    {/* Status Banner */}
                    <div className={cn(
                      "flex items-center gap-3 p-4 rounded-lg border",
                      activeResult.passed 
                        ? "bg-gaming-success/5 border-gaming-success/20 shadow-[0_0_15px_-5px_rgba(34,197,94,0.1)]" 
                        : "bg-gaming-hp/5 border-gaming-hp/20 shadow-[0_0_15px_-5px_rgba(239,68,68,0.1)]"
                    )}>
                      {status && <status.icon className={cn("w-6 h-6", status.color)} />}
                      <div>
                        <p className={cn("text-xl font-bold tracking-tight", status?.color)}>{status?.label}</p>
                        <div className="flex items-center gap-3 mt-0.5">
                          <p className="text-[10px] text-muted-foreground font-mono">
                            Runtime: {activeResult.executionTime?.toFixed(2)} ms
                          </p>
                          <div className="w-1 h-1 rounded-full bg-border" />
                          <p className="text-[10px] text-muted-foreground font-mono uppercase">
                            Case {activeTestIndex + 1}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-bold text-muted-foreground">Input</label>
                          <div className="bg-muted/40 p-3 rounded-lg border border-border/40 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                            {activeResult.input || activeTestCase?.input}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-bold text-muted-foreground">Output</label>
                          <div className={cn(
                            "p-3 rounded-lg border font-mono text-xs min-h-[3rem] overflow-x-auto whitespace-pre-wrap",
                            activeResult.passed 
                              ? "bg-gaming-success/10 border-gaming-success/20 text-gaming-success" 
                              : "bg-gaming-hp/10 border-gaming-hp/20 text-gaming-hp"
                          )}>
                            {activeResult.actual !== undefined && activeResult.actual !== "" 
                              ? activeResult.actual 
                              : activeResult.error ? "(error)" : "(no output)"}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground">Expected</label>
                        <div className="bg-muted/40 p-3 rounded-lg border border-border/40 font-mono text-xs text-gaming-success min-h-[3rem] overflow-x-auto whitespace-pre-wrap">
                          {activeResult.expected || "(empty)"}
                        </div>
                      </div>

                      {activeResult.stdout && (
                        <div className="space-y-2 pt-2 border-t border-border/50">
                          <div className="flex items-center gap-2 mb-1">
                             <Terminal className="w-3 h-3 text-muted-foreground" />
                             <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Standard Output</label>
                          </div>
                          <pre className="bg-black/40 p-4 rounded-xl font-mono text-xs overflow-x-auto whitespace-pre-wrap border border-white/5 text-foreground/90 selection:bg-primary/30">
                            {activeResult.stdout}
                          </pre>
                        </div>
                      )}

                      {activeResult.error && (
                        <div className="space-y-2 pt-2 border-t border-border/50">
                          <div className="flex items-center gap-2 mb-1">
                             <AlertTriangle className="w-3 h-3 text-gaming-hp" />
                             <label className="text-[10px] uppercase font-bold text-gaming-hp tracking-widest">Error Message</label>
                          </div>
                          <pre className="bg-gaming-hp/5 p-4 rounded-xl font-mono text-xs overflow-x-auto whitespace-pre-wrap border border-gaming-hp/20 text-gaming-hp/90 italic">
                            {activeResult.error}
                          </pre>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 space-y-3 text-muted-foreground/60">
                    <div className="p-4 rounded-full bg-muted/20">
                      <Info className="w-8 h-8 opacity-40" />
                    </div>
                    <p className="text-sm font-medium">No results found. Run your code to test!</p>
                  </div>
                )}
              </AnimatePresence>
            </TabsContent>
          </div>
        </ScrollArea>
      </Tabs>
    </div>
  );
}


