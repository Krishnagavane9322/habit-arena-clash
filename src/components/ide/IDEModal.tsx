import { useState, useCallback } from 'react';
import * as React from 'react';
import { EditorMarker } from './CodeEditor';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Send, Lightbulb, Share2, RotateCcw, CheckCircle, XCircle, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CodeEditor } from './CodeEditor';
import { TestCasePanel, TestResult } from './TestCasePanel';
import { OutputConsole, ConsoleOutput } from './OutputConsole';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Confetti from '@/components/effects/Confetti';
import { useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

interface IDEModalProps {
  question: any | null; // Real API problem data
  onClose: () => void;
  onSolve: (question: any) => void;
}

export function IDEModal({ question, onClose, onSolve }: IDEModalProps) {
  const queryClient = useQueryClient();
  const [language, setLanguage] = useState<'javascript' | 'python' | 'cpp' | 'java' | 'csharp' | 'ruby' | 'go' | 'php' | 'swift' | 'rust'>('javascript');
  const [code, setCode] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [activeTestIndex, setActiveTestIndex] = useState(0);
  const [consoleOutputs, setConsoleOutputs] = useState<ConsoleOutput[]>([]);
  const [isSolved, setIsSolved] = useState(question?.isSolved || false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [allTestsPassed, setAllTestsPassed] = useState<boolean | null>(null);
  const [markers, setMarkers] = useState<EditorMarker[]>([]);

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

  // Generate language-specific starter code
  const getStarterCode = (lang: typeof language, problemTitle: string = 'lengthOfLongestSubstring') => {
    const functionName = problemTitle || 'solution';
    
    switch (lang) {
      case 'python':
        return `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next

class Solution:
    def ${functionName}(self, head: ListNode) -> ListNode:
        """
        Your solution here
        """
        pass`;
      
      case 'cpp':
        return `/**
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
        // Your code here
        
    }
};`;
      
      case 'java':
        return `/**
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
        // Your code here
        
    }
}`;

      case 'csharp':
        return `public class Solution {
    public int ${functionName}(string s) {
        // Your code here
        
    }
}`;

      case 'ruby':
        return `def ${functionName}(s)
    # Your code here
    
end`;

      case 'go':
        return `func ${functionName}(s string) int {
    // Your code here
    
}`;

      case 'php':
        return `<?php
class Solution {
    function ${functionName}($s) {
        // Your code here
        
    }
}
?>`;

      case 'swift':
        return `class Solution {
    func ${functionName}(_ s: String) -> Int {
        // Your code here
        
    }
}`;

      case 'rust':
        return `impl Solution {
    pub fn ${functionName}(s: String) -> i32 {
        // Your code here
        
    }
}`;
      
      case 'javascript':
      default:
        return `/**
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
    // Your code here
    
};`;
    }
  };

  // Initialize code with starter template
  React.useEffect(() => {
    if (!code && question) {
      const template = typeof question.starterCode === 'object' 
        ? (question.starterCode[language] || question.starterCode['javascript'])
        : (question.starterCode || getStarterCode(language, question.functionName));
      setCode(template);
    }
  }, [question, language, code]);

  // Update code when language changes
  const handleLanguageChange = (newLang: typeof language) => {
    setLanguage(newLang);
    // Update code to the new language's starter template
    const template = typeof question.starterCode === 'object'
      ? (question.starterCode[newLang] || question.starterCode['javascript'] || getStarterCode(newLang, question.functionName))
      : getStarterCode(newLang, question.functionName);
    
    setCode(template);
    // Clear test results when switching languages
    setTestResults([]);
    setConsoleOutputs([]);
    setAllTestsPassed(null);
  };

  const addConsoleOutput = (type: ConsoleOutput['type'], message: string) => {
    setConsoleOutputs(prev => [...prev, { type, message, timestamp: new Date() }]);
  };

  const parseErrorMarkers = (errorText: string, lang: string) => {
    const newMarkers: EditorMarker[] = [];
    
    if (!errorText) return newMarkers;

    // Node.js format: solution.js:5 or simply 5:10
    const nodeRegex = /(?:solution\.js|jdoodle):(\d+)(?::(\d+))?/;
    // Python format: File "jdoodle.py", line 5
    const pythonRegex = /File "(?:jdoodle\.py|solution\.py)", line (\d+)/;
    // C++/Java format: solution.cpp:5:10: error:
    const cppRegex = /(?:solution|jdoodle)\.(?:cpp|java):(\d+):(\d+):/;

    const lines = errorText.split('\n');
    lines.forEach(lineText => {
      let match;
      if (lang === 'javascript') match = lineText.match(nodeRegex);
      else if (lang === 'python') match = lineText.match(pythonRegex);
      else if (lang === 'cpp' || lang === 'java') match = lineText.match(cppRegex);

      if (match) {
        const line = parseInt(match[1]);
        const column = match[2] ? parseInt(match[2]) : 1;
        newMarkers.push({
          line,
          column,
          message: lineText.trim(),
          severity: 'error'
        });
      }
    });

    return newMarkers;
  };


  const handleRunCode = async () => {
    setIsRunning(true);
    setConsoleOutputs([]);
    setTestResults([]);
    setMarkers([]);
    setAllTestsPassed(null);
    addConsoleOutput('info', 'ℹ️ Running code against visible test cases...');
    
    // Simple validation - check if code has been modified
    const currentStarterCode = typeof question?.starterCode === 'object' 
      ? question.starterCode[language] 
      : question?.starterCode;

    if (code.trim() === currentStarterCode?.trim() || code.trim().length < 20) {
      addConsoleOutput('error', '\n❌ Please write your solution first!');
      addConsoleOutput('info', 'The starter code needs to be completed.');
      setIsRunning(false);
      return;
    }
    
    try {
      addConsoleOutput('info', 'Executing code on server...');
      
      const response = await api.post(`/dsa/problems/${(question as any)._id || (question as any).id}/run`, {
        code,
        language: language,
        input: '', // Can be used for custom input later
        functionName: (question as any).functionName
      });
      
      const { status, testResults: results, totalTests, passedTests } = response.data;
      
      // Update test results for display
      const formattedResults: TestResult[] = results.map((result: any) => ({
        input: result.input,
        expected: result.expectedOutput,
        actual: result.actualOutput,
        passed: result.passed,
        executionTime: result.executionTime,
        error: result.error,
        status: result.status
      }));
      
      setTestResults(formattedResults);
      
      // Parse error markers from the first failure
      const firstFailure = results.find((r: any) => !r.passed);
      if (firstFailure?.error) {
        setMarkers(parseErrorMarkers(firstFailure.error, language));
      }
      
      if (status === 'accepted') {
        addConsoleOutput('success', `\n✓ All visible test cases passed! (${passedTests}/${totalTests})`);
        addConsoleOutput('info', 'Click "Submit Solution" to run against all test cases (including hidden) and earn XP.');
        setAllTestsPassed(true);
      } else if (status === 'compilation_error') {
        addConsoleOutput('error', '\n❌ Compilation Error');
        const firstError = formattedResults.find(r => r.status === 'compilation_error' || r.error);
        if (firstError?.error) {
          addConsoleOutput('error', firstError.error);
        }
        setAllTestsPassed(false);
      } else if (status === 'runtime_error') {
        addConsoleOutput('error', '\n❌ Runtime Error');
        const firstError = formattedResults.find(r => r.status === 'runtime_error' || r.error);
        if (firstError?.error) {
          addConsoleOutput('error', firstError.error);
        }
        addConsoleOutput('info', `${passedTests}/${totalTests} test cases passed`);
        setAllTestsPassed(false);
      } else if (status === 'time_limit_exceeded') {
        addConsoleOutput('error', '\n⏱️ Time Limit Exceeded');
        addConsoleOutput('info', `${passedTests}/${totalTests} test cases passed before timeout`);
        setAllTestsPassed(false);
      } else {
        addConsoleOutput('error', '\n❌ Wrong Answer');
        const firstError = formattedResults.find(r => !r.passed);
        if (firstError?.error) {
          addConsoleOutput('error', firstError.error);
        }
        addConsoleOutput('info', `${passedTests}/${totalTests} test cases passed`);
        setAllTestsPassed(false);
      }
      
    } catch (error: any) {
      console.error('Run code error:', error);
      addConsoleOutput('error', `\n❌ Error: ${error.response?.data?.message || error.message}`);
      setAllTestsPassed(false);
    }
    
    setIsRunning(false);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setConsoleOutputs([]);
    setTestResults([]);
    setMarkers([]);
    addConsoleOutput('info', '📤 Submitting solution...');
    
    // Validate code is not empty or just starter code
    const currentStarterCode = typeof question?.starterCode === 'object' 
      ? question.starterCode[language] 
      : question?.starterCode;

    if (code.trim() === currentStarterCode?.trim() || code.trim().length < 20) {
      addConsoleOutput('error', '\n❌ Please write your solution first!');
      setIsSubmitting(false);
      toast.error('Please write your solution before submitting');
      return;
    }
    
    try {
      const { checkAuth } = useAuthStore.getState();
      
      addConsoleOutput('info', 'Running all test cases (including hidden)...');
      
      const response = await api.post(`/dsa/problems/${(question as any)._id || (question as any).id}/submit`, {
        code,
        language: language,
        functionName: (question as any).functionName
      });
      
      const { success, status, xpEarned, isFirstSolve, testResults: results, totalTests, passedTests, message } = response.data;
      
      // Update test results for display (only show visible test results)
      if (results && results.length > 0) {
        const visibleResults = results.filter((r: any) => !r.isHidden);
        const formattedResults: TestResult[] = visibleResults.map((result: any) => ({
          input: result.input,
          expected: result.expectedOutput,
          actual: result.actualOutput,
          passed: result.passed,
          executionTime: result.executionTime,
          error: result.error,
          status: result.status
        }));
        setTestResults(formattedResults);
        
        // Parse error markers from the first failure
        const firstFailure = results.find((r: any) => !r.passed);
        if (firstFailure?.error) {
          setMarkers(parseErrorMarkers(firstFailure.error, language));
        }
      }
      
      if (status === 'accepted') {
        addConsoleOutput('success', '\n🎉 All test cases passed!');
        if (isFirstSolve) {
          addConsoleOutput('success', `+${xpEarned} XP earned!`);
        } else {
          addConsoleOutput('info', 'You already solved this problem before.');
        }
        
        // Refresh user data to show updated XP
        await checkAuth();
        
        // Invalidate queries to refresh problem list and show solved status
        queryClient.invalidateQueries({ queryKey: ['dsa-problems'] });
        queryClient.invalidateQueries({ queryKey: ['user'] });
        
        setAllTestsPassed(true);
        setIsSolved(true);
        
        if (isFirstSolve) {
          setShowConfetti(true);
          toast.success(`🎉 Congratulations! +${xpEarned} XP earned!`);
          setTimeout(() => setShowConfetti(false), 4000);
        } else {
          toast.success('✓ All tests passed!');
        }
        
        onSolve(question);
      } else if (status === 'compilation_error') {
        addConsoleOutput('error', '\n❌ Compilation Error');
        const firstError = results?.find((r: any) => r.status === 'compilation_error' || r.error);
        if (firstError?.error) {
          addConsoleOutput('error', firstError.error);
        }
        setAllTestsPassed(false);
        toast.error('Compilation error. Check the console for details.');
      } else if (status === 'runtime_error') {
        addConsoleOutput('error', '\n❌ Runtime Error');
        const firstError = results?.find((r: any) => r.status === 'runtime_error' || r.error);
        if (firstError?.error) {
          addConsoleOutput('error', firstError.error);
        }
        addConsoleOutput('info', `${passedTests}/${totalTests} test cases passed`);
        setAllTestsPassed(false);
        toast.error('Runtime error occurred during execution.');
      } else if (status === 'time_limit_exceeded') {
        addConsoleOutput('error', '\n⏱️ Time Limit Exceeded');
        addConsoleOutput('info', `${passedTests}/${totalTests} test cases passed before timeout`);
        setAllTestsPassed(false);
        toast.error('Time limit exceeded. Try optimizing your solution.');
      } else {
        addConsoleOutput('error', '\n❌ Wrong Answer');
        const firstError = results?.find((r: any) => !r.passed);
        if (firstError?.error) {
          addConsoleOutput('error', firstError.error);
        }
        addConsoleOutput('info', `${passedTests}/${totalTests} test cases passed`);
        addConsoleOutput('info', 'Check the test case panel to see which tests failed.');
        setAllTestsPassed(false);
        toast.error(`${passedTests}/${totalTests} test cases passed. Keep trying!`);
      }
    } catch (error: any) {
      console.error('Submission error:', error);
      addConsoleOutput('error', `\n❌ Error: ${error.response?.data?.message || error.message}`);
      setAllTestsPassed(false);
      toast.error('Failed to submit solution. Please try again.');
    }

    setIsSubmitting(false);
  };

  const handleReset = () => {
    setCode(getStarterCode(language, question?.functionName));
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
            <span className="text-sm text-gaming-xp font-semibold">+{question.xpReward || 50} XP</span>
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
              <h4 className="font-semibold text-foreground mb-2">Test Cases:</h4>
              {question.testCases && question.testCases.length > 0 ? (
                question.testCases.slice(0, 2).map((testCase: any, i: number) => (
                  <div key={i} className="bg-muted/30 rounded-lg p-3 mb-2 font-mono text-sm">
                    <p><span className="text-gaming-primary">Input:</span> {testCase.input}</p>
                    <p><span className="text-gaming-success">Expected:</span> {testCase.expectedOutput}</p>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No test cases available</p>
              )}
            </div>
            
            {/* Hints */}
            {question.hints && question.hints.length > 0 && (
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
                      {question.hints.map((hint: string, i: number) => (
                        <div key={i} className="bg-gaming-xp/10 border border-gaming-xp/20 rounded-lg p-3 text-sm">
                          💡 {hint}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
          
          {/* Right Panel - IDE */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Code Editor */}
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
                <div className="flex items-center gap-2">
                  <select
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value as any)}
                    className="bg-background border border-border rounded px-3 py-1 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {languageOptions.map((lang) => (
                      <option key={lang.value} value={lang.value}>
                        {lang.icon} {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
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
                <CodeEditor code={code} onChange={setCode} language={language} markers={markers} />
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
