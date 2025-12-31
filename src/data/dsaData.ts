// DSA Questions and Puzzles Mock Data

export interface DSAQuestion {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  xpReward: number;
  bpReward: number;
  isSolved: boolean;
  examples: { input: string; output: string }[];
  hints: string[];
  starterCode: string;
  testCases: { input: string; expected: string }[];
}

export interface Puzzle {
  id: string;
  title: string;
  description: string;
  category: 'logic' | 'pattern' | 'math' | 'algorithm';
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
  isSolved: boolean;
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export interface DSABadge {
  id: string;
  name: string;
  icon: string;
  description: string;
  requirement: string;
  isUnlocked: boolean;
  xpBonus: number;
  category: 'dsa' | 'puzzle' | 'streak' | 'special';
}

export interface UserDSAStats {
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  puzzlesSolved: number;
  totalXp: number;
  totalBp: number;
  currentStreak: number;
  longestStreak: number;
  rank: string;
}

export const userDSAStats: UserDSAStats = {
  totalSolved: 47,
  easySolved: 25,
  mediumSolved: 18,
  hardSolved: 4,
  puzzlesSolved: 32,
  totalXp: 8450,
  totalBp: 2340,
  currentStreak: 12,
  longestStreak: 28,
  rank: 'Code Warrior'
};

export const dsaQuestions: DSAQuestion[] = [
  // Easy Questions
  {
    id: 'dsa-1',
    title: 'Two Sum',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers that add up to target.',
    difficulty: 'easy',
    category: 'Arrays',
    xpReward: 50,
    bpReward: 10,
    isSolved: true,
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' }
    ],
    hints: ['Try using a hash map to store complements', 'One-pass solution is possible'],
    starterCode: 'function twoSum(nums, target) {\n  // Your code here\n}',
    testCases: [
      { input: '[2,7,11,15], 9', expected: '[0,1]' },
      { input: '[3,2,4], 6', expected: '[1,2]' }
    ]
  },
  {
    id: 'dsa-2',
    title: 'Reverse String',
    description: 'Write a function that reverses a string in-place.',
    difficulty: 'easy',
    category: 'Strings',
    xpReward: 40,
    bpReward: 8,
    isSolved: true,
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]' }
    ],
    hints: ['Use two pointers approach', 'Swap characters from both ends'],
    starterCode: 'function reverseString(s) {\n  // Your code here\n}',
    testCases: [
      { input: '["h","e","l","l","o"]', expected: '["o","l","l","e","h"]' }
    ]
  },
  {
    id: 'dsa-3',
    title: 'Valid Parentheses',
    description: 'Given a string s containing just the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid.',
    difficulty: 'easy',
    category: 'Stack',
    xpReward: 50,
    bpReward: 10,
    isSolved: false,
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' }
    ],
    hints: ['Use a stack data structure', 'Match opening brackets with closing ones'],
    starterCode: 'function isValid(s) {\n  // Your code here\n}',
    testCases: [
      { input: '"()"', expected: 'true' },
      { input: '"()[]{}"', expected: 'true' }
    ]
  },
  {
    id: 'dsa-4',
    title: 'Maximum Subarray',
    description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.',
    difficulty: 'easy',
    category: 'Dynamic Programming',
    xpReward: 60,
    bpReward: 12,
    isSolved: false,
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6' }
    ],
    hints: ["Kadane's algorithm is optimal", 'Track current sum and max sum'],
    starterCode: 'function maxSubArray(nums) {\n  // Your code here\n}',
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expected: '6' }
    ]
  },
  // Medium Questions
  {
    id: 'dsa-5',
    title: 'Longest Substring Without Repeating',
    description: 'Given a string s, find the length of the longest substring without repeating characters.',
    difficulty: 'medium',
    category: 'Sliding Window',
    xpReward: 100,
    bpReward: 25,
    isSolved: true,
    examples: [
      { input: 's = "abcabcbb"', output: '3' },
      { input: 's = "bbbbb"', output: '1' }
    ],
    hints: ['Use sliding window technique', 'Track character positions with a hash map'],
    starterCode: 'function lengthOfLongestSubstring(s) {\n  // Your code here\n}',
    testCases: [
      { input: '"abcabcbb"', expected: '3' },
      { input: '"bbbbb"', expected: '1' }
    ]
  },
  {
    id: 'dsa-6',
    title: '3Sum',
    description: 'Given an integer array nums, return all the triplets that sum to zero.',
    difficulty: 'medium',
    category: 'Two Pointers',
    xpReward: 120,
    bpReward: 30,
    isSolved: false,
    examples: [
      { input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]' }
    ],
    hints: ['Sort the array first', 'Use two pointers for each element'],
    starterCode: 'function threeSum(nums) {\n  // Your code here\n}',
    testCases: [
      { input: '[-1,0,1,2,-1,-4]', expected: '[[-1,-1,2],[-1,0,1]]' }
    ]
  },
  {
    id: 'dsa-7',
    title: 'Binary Tree Level Order Traversal',
    description: 'Given the root of a binary tree, return the level order traversal of its nodes values.',
    difficulty: 'medium',
    category: 'Trees',
    xpReward: 110,
    bpReward: 28,
    isSolved: false,
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' }
    ],
    hints: ['Use BFS with a queue', 'Process nodes level by level'],
    starterCode: 'function levelOrder(root) {\n  // Your code here\n}',
    testCases: [
      { input: '[3,9,20,null,null,15,7]', expected: '[[3],[9,20],[15,7]]' }
    ]
  },
  // Hard Questions
  {
    id: 'dsa-8',
    title: 'Merge K Sorted Lists',
    description: 'You are given an array of k linked-lists, each linked-list is sorted in ascending order. Merge all into one sorted linked-list.',
    difficulty: 'hard',
    category: 'Linked List',
    xpReward: 200,
    bpReward: 50,
    isSolved: true,
    examples: [
      { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' }
    ],
    hints: ['Use a min-heap/priority queue', 'Divide and conquer approach works too'],
    starterCode: 'function mergeKLists(lists) {\n  // Your code here\n}',
    testCases: [
      { input: '[[1,4,5],[1,3,4],[2,6]]', expected: '[1,1,2,3,4,4,5,6]' }
    ]
  },
  {
    id: 'dsa-9',
    title: 'Trapping Rain Water',
    description: 'Given n non-negative integers representing an elevation map, compute how much water it can trap after raining.',
    difficulty: 'hard',
    category: 'Two Pointers',
    xpReward: 220,
    bpReward: 55,
    isSolved: false,
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' }
    ],
    hints: ['Two pointers from both ends', 'Track max heights from left and right'],
    starterCode: 'function trap(height) {\n  // Your code here\n}',
    testCases: [
      { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', expected: '6' }
    ]
  },
  {
    id: 'dsa-10',
    title: 'Word Ladder',
    description: 'Given two words and a dictionary, find the length of shortest transformation sequence from beginWord to endWord.',
    difficulty: 'hard',
    category: 'Graph BFS',
    xpReward: 250,
    bpReward: 60,
    isSolved: false,
    examples: [
      { input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]', output: '5' }
    ],
    hints: ['Use BFS for shortest path', 'Build adjacency list with wildcards'],
    starterCode: 'function ladderLength(beginWord, endWord, wordList) {\n  // Your code here\n}',
    testCases: [
      { input: '"hit", "cog", ["hot","dot","dog","lot","log","cog"]', expected: '5' }
    ]
  }
];

export const puzzles: Puzzle[] = [
  {
    id: 'puzzle-1',
    title: 'Missing Number',
    description: 'Find the pattern and identify the missing number.',
    category: 'pattern',
    difficulty: 'easy',
    xpReward: 30,
    isSolved: true,
    question: 'What comes next in the sequence: 2, 6, 12, 20, 30, ?',
    options: ['40', '42', '44', '48'],
    answer: '42',
    explanation: 'The differences are 4, 6, 8, 10, 12. So 30 + 12 = 42'
  },
  {
    id: 'puzzle-2',
    title: 'Logic Gate',
    description: 'Solve this boolean logic puzzle.',
    category: 'logic',
    difficulty: 'easy',
    xpReward: 35,
    isSolved: true,
    question: 'If A AND B = True, and B OR C = False, what is C?',
    options: ['True', 'False', 'Cannot be determined'],
    answer: 'False',
    explanation: 'If B OR C = False, both B and C must be False. But A AND B = True means B = True. Contradiction! So C must be False.'
  },
  {
    id: 'puzzle-3',
    title: 'Array Rotation',
    description: 'Predict the output after array operations.',
    category: 'algorithm',
    difficulty: 'medium',
    xpReward: 60,
    isSolved: false,
    question: 'Array [1,2,3,4,5] is rotated right by 2 positions. What is the result?',
    options: ['[3,4,5,1,2]', '[4,5,1,2,3]', '[2,3,4,5,1]', '[5,4,3,2,1]'],
    answer: '[4,5,1,2,3]',
    explanation: 'Right rotation by 2: last 2 elements move to front. [4,5] + [1,2,3] = [4,5,1,2,3]'
  },
  {
    id: 'puzzle-4',
    title: 'Binary Search Count',
    description: 'Calculate the number of comparisons.',
    category: 'algorithm',
    difficulty: 'medium',
    xpReward: 70,
    isSolved: false,
    question: 'In worst case, how many comparisons are needed to find an element in a sorted array of 1000 elements using binary search?',
    options: ['10', '100', '500', '1000'],
    answer: '10',
    explanation: 'Binary search has O(log n) complexity. log2(1000) ≈ 10 comparisons in worst case.'
  },
  {
    id: 'puzzle-5',
    title: 'Recursion Depth',
    description: 'Calculate the recursion depth.',
    category: 'algorithm',
    difficulty: 'hard',
    xpReward: 100,
    isSolved: false,
    question: 'For fibonacci(10) using naive recursion, how many function calls are made?',
    options: ['10', '55', '89', '177'],
    answer: '177',
    explanation: 'Naive fibonacci has exponential calls. fib(n) makes 2*fib(n+1) - 1 calls. fib(10) = 89, so 2*89 - 1 = 177 calls.'
  },
  {
    id: 'puzzle-6',
    title: 'Time Complexity',
    description: 'Identify the time complexity.',
    category: 'algorithm',
    difficulty: 'medium',
    xpReward: 55,
    isSolved: true,
    question: 'What is the time complexity of merging two sorted arrays of size n and m?',
    options: ['O(n*m)', 'O(n+m)', 'O(log(n+m))', 'O(n^2)'],
    answer: 'O(n+m)',
    explanation: 'We traverse each array once using two pointers, so total operations = n + m.'
  }
];

export const dsaBadges: DSABadge[] = [
  {
    id: 'badge-1',
    name: 'First Steps',
    icon: '🎯',
    description: 'Solved your first DSA problem',
    requirement: 'Solve 1 problem',
    isUnlocked: true,
    xpBonus: 50,
    category: 'dsa'
  },
  {
    id: 'badge-2',
    name: 'Easy Master',
    icon: '🌟',
    description: 'Mastered easy level problems',
    requirement: 'Solve 20 easy problems',
    isUnlocked: true,
    xpBonus: 200,
    category: 'dsa'
  },
  {
    id: 'badge-3',
    name: 'Medium Warrior',
    icon: '⚔️',
    description: 'Conquered medium challenges',
    requirement: 'Solve 15 medium problems',
    isUnlocked: true,
    xpBonus: 400,
    category: 'dsa'
  },
  {
    id: 'badge-4',
    name: 'Hard Crusher',
    icon: '💀',
    description: 'Defeated hard problems',
    requirement: 'Solve 5 hard problems',
    isUnlocked: false,
    xpBonus: 800,
    category: 'dsa'
  },
  {
    id: 'badge-5',
    name: 'Puzzle Solver',
    icon: '🧩',
    description: 'Logic puzzle enthusiast',
    requirement: 'Solve 25 puzzles',
    isUnlocked: true,
    xpBonus: 300,
    category: 'puzzle'
  },
  {
    id: 'badge-6',
    name: 'Week Warrior',
    icon: '🔥',
    description: '7-day solving streak',
    requirement: 'Maintain 7-day streak',
    isUnlocked: true,
    xpBonus: 150,
    category: 'streak'
  },
  {
    id: 'badge-7',
    name: 'Month Master',
    icon: '👑',
    description: '30-day solving streak',
    requirement: 'Maintain 30-day streak',
    isUnlocked: false,
    xpBonus: 1000,
    category: 'streak'
  },
  {
    id: 'badge-8',
    name: 'Algorithm Ace',
    icon: '🏆',
    description: 'Master of algorithms',
    requirement: 'Solve 50 total problems',
    isUnlocked: false,
    xpBonus: 500,
    category: 'special'
  },
  {
    id: 'badge-9',
    name: 'Speed Demon',
    icon: '⚡',
    description: 'Solved 5 problems in one day',
    requirement: 'Solve 5 problems in 24h',
    isUnlocked: true,
    xpBonus: 250,
    category: 'special'
  }
];
