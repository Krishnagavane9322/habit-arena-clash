import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, CheckCircle, Lightbulb, Share2, Copy, RotateCcw, Send, ExternalLink } from 'lucide-react';
import { DSAQuestion } from '@/data/dsaData';
import { Button } from '@/components/ui/button';
import { CodeEditor } from '../ide/CodeEditor';
import { TestCasePanel, TestResult } from '../ide/TestCasePanel';
import { OutputConsole, ConsoleOutput } from '../ide/OutputConsole';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Confetti from '@/components/effects/Confetti';
import { useQueryClient } from '@tanstack/react-query';

interface QuestionModalProps {
  question: any | null;
  onClose: () => void;
  onSolve: (question: any) => void;
}

export function QuestionModal({ question, onClose, onSolve }: QuestionModalProps) {
  const queryClient = useQueryClient();
  const [language, setLanguage] = useState<'javascript' | 'python' | 'cpp' | 'java' | 'csharp' | 'ruby' | 'go' | 'php' | 'swift' | 'rust'>('javascript');
  const [code, setCode] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSolved, setIsSolved] = useState(question?.isSolved || false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [consoleOutputs, setConsoleOutputs] = useState<ConsoleOutput[]>([]);
  const [allTestsPassed, setAllTestsPassed] = useState<boolean | null>(null);

  useEffect(() => {
    if (question && !code) {
      setCode(question.starterCode || getStarterCode(language, question.functionName));
    }
  }, [question]);

  if (!question) return null;

  const languageOptions = [
    { value: 'javascript', label: 'JavaScript', icon: '🟨' },
    { value: 'python', label: 'Python', icon: '🐍' },
    { value: 'cpp', label: 'C++', icon: '⚙️' },
    { value: 'java', label: 'Java', icon: '☕' },
    { value: 'csharp', label: 'C#', icon: '🔷' },
    { value: 'ruby', label: 'Ruby', icon: '💎' },
    { value: 'go', label: 'Go', icon: '🐹' },
    { value: 'php', label: 'PHP', icon: '🐘' },
    { value: 'swift', label: 'Swift', icon: '🍎' },
    { value: 'rust', label: 'Rust', icon: '🦀' }
  ] as const;

  const getStarterCode = (lang: typeof language, functionName: string = 'solution') => {
    switch (lang) {
      case 'python': return `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next

class Solution:
    def ${functionName}(self, head: ListNode) -> ListNode:
        pass`;
      
      case 'cpp': return `/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* ${functionName}(ListNode* head) {
        
    }
};`;
      
      case 'java': return `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
class Solution {
    public ListNode ${functionName}(ListNode head) {
        
    }
}`;
      
      case 'javascript': return `/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @return {ListNode}
 */
var ${functionName} = function(head) {
    
};`;
      
      case 'csharp': return `public class Solution {\n    public int ${functionName}(string s) {\n        \n    }\n}`;
      case 'ruby': return `def ${functionName}(s)\nend`;
      case 'go': return `func ${functionName}(s string) int {\n}`;
      case 'php': return `<?php\nclass Solution {\n    function ${functionName}($s) {\n    }\n}\n?>`;
      case 'swift': return `class Solution {\n    func ${functionName}(_ s: String) -> Int {\n    }\n}`;
      case 'rust': return `impl Solution {\n    pub fn ${functionName}(s: String) -> i32 {\n    }\n}`;
      default: return `var ${functionName} = function(s) {\n};`;
    }
  };

  const handleLanguageChange = (newLang: typeof language) => {
    setLanguage(newLang);
    setCode(getStarterCode(newLang, question.functionName));
  };

  const addConsoleOutput = (type: ConsoleOutput['type'], message: string) => {
    setConsoleOutputs(prev => [...prev, { type, message, timestamp: new Date() }]);
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setConsoleOutputs([]);
    setTestResults([]);
    addConsoleOutput('info', 'Running code...');
    
    try {
      const api = (await import('@/lib/api')).default;
      const response = await api.post(`/dsa/problems/${question._id || question.id}/run`, {
        code,
        language,
        functionName: question.functionName
      });
      
      const { status, testResults: results } = response.data;
      setTestResults(results);
      
      if (status === 'accepted') {
        addConsoleOutput('success', '✓ All visible test cases passed!');
        setAllTestsPassed(true);
      } else {
        addConsoleOutput('error', `❌ ${status.replace('_', ' ')}`);
        setAllTestsPassed(false);
      }
    } catch (error: any) {
      addConsoleOutput('error', `Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const api = (await import('@/lib/api')).default;
      const response = await api.post(`/dsa/problems/${question._id || question.id}/submit`, {
        code,
        language,
        functionName: question.functionName
      });
      
      const { status, xpEarned, isFirstSolve } = response.data;
      
      if (status === 'accepted') {
        setIsSolved(true);
        setShowConfetti(true);
        queryClient.invalidateQueries({ queryKey: ['dsa-problems'] });
        toast.success(isFirstSolve ? `🎉 Solved! +${xpEarned} XP earned!` : '✓ All tests passed!');
        onSolve(question);
        setTimeout(() => setShowConfetti(false), 3000);
      } else {
        toast.error('Some tests failed. Keep trying!');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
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
        className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        {showConfetti && <Confetti />}
        
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-card w-full max-w-6xl max-h-[95vh] rounded-xl border border-border shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
            <div className="flex items-center gap-3">
              <span className={cn('px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider', difficultyConfig[question.difficulty as 'easy'|'medium'|'hard'])}>
                {question.difficulty}
              </span>
              <h2 className="text-xl font-bold text-foreground">{question.title}</h2>
              {isSolved && <CheckCircle className="w-5 h-5 text-gaming-success" />}
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1 hover:bg-muted rounded-full">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Main Content Area */}
          <div className="flex-1 flex overflow-hidden min-h-0">
            {/* Left Side: Description */}
            <div className="w-[400px] flex flex-col border-r border-border bg-muted/10">
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3">Description</h3>
                  <div className="text-foreground/90 leading-relaxed text-sm whitespace-pre-wrap">{question.description}</div>
                </div>
                
                {question.testCases && (
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3">Examples</h3>
                    <div className="space-y-3">
                      {question.testCases.slice(0, 2).map((example: any, i: number) => (
                        <div key={i} className="bg-muted/30 rounded-lg p-3 border border-border/50 font-mono text-xs">
                          <div className="mb-1"><span className="text-gaming-primary opacity-80">Input:</span> {example.input}</div>
                          <div><span className="text-gaming-success opacity-80">Output:</span> {example.expectedOutput}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {question.hints && question.hints.length > 0 && (
                  <div>
                    <button onClick={() => setShowHints(!showHints)} className="flex items-center gap-2 text-gaming-xp hover:opacity-80 transition-opacity text-sm font-medium">
                      <Lightbulb className="w-4 h-4" />
                      {showHints ? 'Hide' : 'Show'} Hints
                    </button>
                    {showHints && (
                      <div className="mt-3 space-y-2">
                        {question.hints.map((hint: string, i: number) => (
                          <div key={i} className="bg-gaming-xp/5 border border-gaming-xp/20 rounded-lg p-3 text-xs italic text-gaming-xp/90 leading-relaxed">
                            💡 {hint}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Side: IDE */}
            <div className="flex-1 flex flex-col bg-background overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/20">
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as any)}
                  className="bg-muted/50 border border-border rounded-md px-3 py-1 text-xs font-medium focus:ring-1 focus:ring-gaming-primary outline-none"
                >
                  {languageOptions.map((lang) => (
                    <option key={lang.value} value={lang.value}>{lang.icon} {lang.label}</option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => setCode(getStarterCode(language, question.functionName))}>
                    <RotateCcw className="w-3 h-3 mr-1" /> Reset
                  </Button>
                </div>
              </div>
              
              <div className="flex-1 min-h-0 bg-[#1e1e1e]">
                <CodeEditor code={code} onChange={setCode} language={language} />
              </div>

              {/* Console/Test Results */}
              <div className="h-1/3 border-t border-border flex bg-muted/5 overflow-hidden">
                <div className="flex-1 border-r border-border">
                  <TestCasePanel testCases={question.testCases} results={testResults} isRunning={isRunning} activeTestIndex={0} onSelectTest={() => {}} />
                </div>
                <div className="w-[300px]">
                  <OutputConsole outputs={consoleOutputs} isRunning={isRunning} />
                </div>
              </div>
            </div>
          </div>
          
          {/* Footer */}
          <div className="p-4 border-t border-border bg-muted/30 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => {
                navigator.clipboard.writeText(code);
                toast.success('Code copied!');
              }} variant="outline" size="sm">
                <Copy className="w-4 h-4 mr-2" /> Copy Code
              </Button>
            </div>
            
            <div className="flex items-center gap-3">
              <Button onClick={handleRunCode} disabled={isRunning || isSubmitting} variant="outline" className="border-gaming-primary/50 text-gaming-primary hover:bg-gaming-primary/5">
                <Play className="w-4 h-4 mr-2" /> Run
              </Button>
              <Button onClick={handleSubmit} disabled={isRunning || isSubmitting} className="bg-gaming-success hover:bg-gaming-success/90 text-black font-bold px-8 shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                <Send className="w-4 h-4 mr-2" /> {isSubmitting ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
