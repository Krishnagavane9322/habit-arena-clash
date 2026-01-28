// Coding Arena Metadata and Interfaces

export interface CodingLanguage {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  problemCount: number;
  easyCount?: number;
  mediumCount?: number;
  hardCount?: number;
}

export interface CodingProblem {
  id: string;
  _id?: string; // MongoDB ID
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'easy' | 'medium' | 'hard';
  xp?: number;
  xpReward?: number; // Backend field
  language: string;
  topic?: string;
  category?: string; // Backend field
  description: string;
  constraints?: string[];
  inputFormat?: string;
  outputFormat?: string;
  examples?: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  testCases?: {
    input: string;
    expected?: string;
    expectedOutput?: string; // Backend field
    isHidden?: boolean;
  }[];
  starterCode: string | Record<string, string>;
  functionName?: string;
}

// Static metadata for languages (icons, colors, descriptions)
export const languageMetadata: Record<string, Partial<CodingLanguage>> = {
  cpp: {
    name: 'C++',
    icon: '⚡',
    description: 'High-performance systems programming with powerful abstractions',
    color: 'hsl(200, 80%, 50%)',
  },
  java: {
    name: 'Java',
    icon: '☕',
    description: 'Enterprise-grade object-oriented programming',
    color: 'hsl(15, 85%, 55%)',
  },
  python: {
    name: 'Python',
    icon: '🐍',
    description: 'Clean, readable code for rapid development',
    color: 'hsl(55, 70%, 50%)',
  },
  javascript: {
    name: 'JavaScript',
    icon: '🌐',
    description: 'Dynamic scripting for web and beyond',
    color: 'hsl(50, 90%, 55%)',
  },
};

export const topicFilters = ['Arrays', 'Strings', 'Linked Lists', 'Trees', 'Graphs', 'Dynamic Programming', 'Math', 'Stack', 'Queue', 'Hash Table'];
