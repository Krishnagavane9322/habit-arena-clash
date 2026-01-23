import { create } from 'zustand';

export interface TestResult {
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  executionTime?: number;
}

interface CodingState {
  // Current problem state
  currentLanguage: string;
  currentCode: string;
  selectedProblemId: string | null;
  
  // Execution state
  isRunning: boolean;
  isSubmitting: boolean;
  testResults: TestResult[];
  submissionStatus: 'idle' | 'success' | 'failed';
  
  // XP state
  xpGained: number;
  showXpAnimation: boolean;
  
  // Actions
  setCurrentLanguage: (language: string) => void;
  setCurrentCode: (code: string) => void;
  setSelectedProblemId: (id: string | null) => void;
  setIsRunning: (running: boolean) => void;
  setIsSubmitting: (submitting: boolean) => void;
  setTestResults: (results: TestResult[]) => void;
  setSubmissionStatus: (status: 'idle' | 'success' | 'failed') => void;
  triggerXpGain: (xp: number) => void;
  hideXpAnimation: () => void;
  resetProblemState: () => void;
}

export const useCodingStore = create<CodingState>((set) => ({
  // Initial state
  currentLanguage: 'javascript',
  currentCode: '',
  selectedProblemId: null,
  isRunning: false,
  isSubmitting: false,
  testResults: [],
  submissionStatus: 'idle',
  xpGained: 0,
  showXpAnimation: false,
  
  // Actions
  setCurrentLanguage: (language) => set({ currentLanguage: language }),
  setCurrentCode: (code) => set({ currentCode: code }),
  setSelectedProblemId: (id) => set({ selectedProblemId: id }),
  setIsRunning: (running) => set({ isRunning: running }),
  setIsSubmitting: (submitting) => set({ isSubmitting: submitting }),
  setTestResults: (results) => set({ testResults: results }),
  setSubmissionStatus: (status) => set({ submissionStatus: status }),
  
  triggerXpGain: (xp) => set({ xpGained: xp, showXpAnimation: true }),
  hideXpAnimation: () => set({ showXpAnimation: false }),
  
  resetProblemState: () => set({
    testResults: [],
    submissionStatus: 'idle',
    isRunning: false,
    isSubmitting: false,
  }),
}));
