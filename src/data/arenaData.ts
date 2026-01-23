// DSA Arena Mock Data - LeetCode-style problems, battles, and power-ups

export interface ArenaProblem {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  hints: string[];
  starterCode: Record<string, string>;
  testCases: { input: string; expected: string; isHidden?: boolean }[];
  xpReward: number;
  bpReward: number;
  timeLimit: number; // in minutes
  memoryLimit: string;
  participants: number;
  solvedBy: number;
  isSolved: boolean;
  isDailyChallenge?: boolean;
}

export interface DSABattle {
  id: string;
  type: '1v1' | 'group' | 'tournament';
  problemId: string;
  problemTitle: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'waiting' | 'active' | 'completed';
  participants: BattleParticipant[];
  maxParticipants: number;
  timeLimit: number;
  startTime?: Date;
  endTime?: Date;
  winner?: string;
  xpReward: number;
  bpReward: number;
}

export interface BattleParticipant {
  id: string;
  username: string;
  avatar: string;
  status: 'solving' | 'submitted' | 'failed';
  attempts: number;
  solveTime?: number;
  rank?: number;
}

export interface PowerUp {
  id: string;
  name: string;
  icon: string;
  description: string;
  effect: string;
  cooldown: number; // in hours
  isLocked: boolean;
  requiredLevel: number;
  usesRemaining?: number;
  lastUsed?: Date;
  category: 'time' | 'protection' | 'boost' | 'revival';
}

export interface ArenaBadge {
  id: string;
  name: string;
  icon: string;
  description: string;
  requirement: string;
  isUnlocked: boolean;
  xpBonus: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
}

export interface TeamBattle {
  id: string;
  teamName: string;
  collegeName?: string;
  members: BattleParticipant[];
  totalHp: number;
  maxHp: number;
  totalXp: number;
  rank: number;
  logo?: string;
}

export interface AIFeedback {
  timeComplexity: string;
  spaceComplexity: string;
  optimizationHints: string[];
  edgeCaseWarnings: string[];
  codeQuality: 'poor' | 'good' | 'excellent';
  score: number;
}

export interface LeaderboardEntry {
  rank: number;
  previousRank: number;
  userId: string;
  username: string;
  avatar: string;
  level: number;
  totalXp: number;
  problemsSolved: number;
  battlesWon: number;
  winStreak: number;
  badges: string[];
  college?: string;
}

// Mock Leaderboard Data
export const globalLeaderboard: LeaderboardEntry[] = [
  {
    rank: 1,
    previousRank: 1,
    userId: 'user-101',
    username: 'AlgoMaster',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AlgoMaster',
    level: 42,
    totalXp: 125430,
    problemsSolved: 847,
    battlesWon: 234,
    winStreak: 15,
    badges: ['dsa-destroyer', 'consistency-king', 'comeback-legend'],
    college: 'MIT'
  },
  {
    rank: 2,
    previousRank: 4,
    userId: 'user-102',
    username: 'CodeNinja',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CodeNinja',
    level: 39,
    totalXp: 112890,
    problemsSolved: 723,
    battlesWon: 198,
    winStreak: 8,
    badges: ['dsa-destroyer', 'night-owl'],
    college: 'Stanford'
  },
  {
    rank: 3,
    previousRank: 2,
    userId: 'user-103',
    username: 'BinaryBeast',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BinaryBeast',
    level: 38,
    totalXp: 108560,
    problemsSolved: 698,
    battlesWon: 187,
    winStreak: 5,
    badges: ['early-bird', 'consistency-king'],
    college: 'Berkeley'
  },
  {
    rank: 4,
    previousRank: 3,
    userId: 'user-104',
    username: 'StackSurfer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=StackSurfer',
    level: 36,
    totalXp: 98450,
    problemsSolved: 645,
    battlesWon: 156,
    winStreak: 3,
    badges: ['comeback-legend'],
    college: 'Carnegie Mellon'
  },
  {
    rank: 5,
    previousRank: 7,
    userId: 'user-105',
    username: 'RecursiveRuler',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=RecursiveRuler',
    level: 34,
    totalXp: 89230,
    problemsSolved: 589,
    battlesWon: 142,
    winStreak: 6,
    badges: ['night-owl', 'dsa-destroyer'],
    college: 'Georgia Tech'
  },
  {
    rank: 6,
    previousRank: 5,
    userId: 'user-106',
    username: 'GraphGuru',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GraphGuru',
    level: 33,
    totalXp: 85670,
    problemsSolved: 567,
    battlesWon: 134,
    winStreak: 2,
    badges: ['early-bird'],
    college: 'UCLA'
  },
  {
    rank: 7,
    previousRank: 6,
    userId: 'user-107',
    username: 'DPDynamo',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DPDynamo',
    level: 32,
    totalXp: 82340,
    problemsSolved: 534,
    battlesWon: 128,
    winStreak: 4,
    badges: ['consistency-king'],
    college: 'University of Michigan'
  },
  {
    rank: 8,
    previousRank: 9,
    userId: 'user-108',
    username: 'HeapHero',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=HeapHero',
    level: 31,
    totalXp: 78900,
    problemsSolved: 512,
    battlesWon: 119,
    winStreak: 7,
    badges: ['comeback-legend', 'night-owl'],
    college: 'UT Austin'
  },
  {
    rank: 9,
    previousRank: 8,
    userId: 'user-109',
    username: 'TreeTraverser',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TreeTraverser',
    level: 30,
    totalXp: 75430,
    problemsSolved: 489,
    battlesWon: 112,
    winStreak: 1,
    badges: ['early-bird'],
    college: 'Cornell'
  },
  {
    rank: 10,
    previousRank: 12,
    userId: 'user-110',
    username: 'BitManipulator',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BitManipulator',
    level: 29,
    totalXp: 72100,
    problemsSolved: 467,
    battlesWon: 105,
    winStreak: 3,
    badges: ['dsa-destroyer'],
    college: 'Purdue'
  },
  {
    rank: 11,
    previousRank: 10,
    userId: 'user-1',
    username: 'You',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CurrentUser',
    level: 28,
    totalXp: 68750,
    problemsSolved: 445,
    battlesWon: 98,
    winStreak: 5,
    badges: ['consistency-king', 'early-bird'],
    college: 'Your College'
  },
  {
    rank: 12,
    previousRank: 11,
    userId: 'user-112',
    username: 'LinkedListLord',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LinkedListLord',
    level: 27,
    totalXp: 65200,
    problemsSolved: 423,
    battlesWon: 92,
    winStreak: 2,
    badges: ['night-owl'],
    college: 'UIUC'
  }
];

// Arena Problems (LeetCode-style)
export const arenaProblems: ArenaProblem[] = [
  {
    id: 'arena-1',
    title: 'Two Sum',
    difficulty: 'easy',
    category: 'Arrays',
    description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
    inputFormat: 'First line: array of integers\nSecond line: target integer',
    outputFormat: 'Array of two indices',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
      { input: 'nums = [3,3], target = 6', output: '[0,1]' }
    ],
    hints: [
      'A brute force approach would be O(n²). Can you do better?',
      'Try using a hash map to store complements.',
      'One-pass solution is possible with O(n) time complexity.'
    ],
    starterCode: {
      javascript: 'function twoSum(nums, target) {\n  // Your code here\n  \n}',
      python: 'def twoSum(nums, target):\n    # Your code here\n    pass',
      cpp: 'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Your code here\n    }\n};',
      java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n    }\n}'
    },
    testCases: [
      { input: '[2,7,11,15], 9', expected: '[0,1]' },
      { input: '[3,2,4], 6', expected: '[1,2]' },
      { input: '[3,3], 6', expected: '[0,1]' },
      { input: '[1,5,3,7,2], 9', expected: '[1,3]', isHidden: true }
    ],
    xpReward: 50,
    bpReward: 15,
    timeLimit: 15,
    memoryLimit: '256 MB',
    participants: 12453,
    solvedBy: 8234,
    isSolved: false,
    isDailyChallenge: true
  },
  {
    id: 'arena-2',
    title: 'Valid Parentheses',
    difficulty: 'easy',
    category: 'Stack',
    description: 'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.',
    inputFormat: 'String containing parentheses',
    outputFormat: 'Boolean (true/false)',
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only \'()[]{}\''
    ],
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' }
    ],
    hints: [
      'Use a stack to keep track of opening brackets.',
      'When you encounter a closing bracket, check if it matches the top of the stack.'
    ],
    starterCode: {
      javascript: 'function isValid(s) {\n  // Your code here\n  \n}',
      python: 'def isValid(s):\n    # Your code here\n    pass',
      cpp: 'class Solution {\npublic:\n    bool isValid(string s) {\n        // Your code here\n    }\n};',
      java: 'class Solution {\n    public boolean isValid(String s) {\n        // Your code here\n    }\n}'
    },
    testCases: [
      { input: '"()"', expected: 'true' },
      { input: '"()[]{}"', expected: 'true' },
      { input: '"(]"', expected: 'false' },
      { input: '"{[]}"', expected: 'true', isHidden: true }
    ],
    xpReward: 50,
    bpReward: 15,
    timeLimit: 10,
    memoryLimit: '256 MB',
    participants: 9876,
    solvedBy: 7234,
    isSolved: true
  },
  {
    id: 'arena-3',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'medium',
    category: 'Sliding Window',
    description: 'Given a string `s`, find the length of the longest substring without repeating characters.',
    inputFormat: 'String s',
    outputFormat: 'Integer (length of longest substring)',
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's consists of English letters, digits, symbols and spaces.'
    ],
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with the length of 3.' },
      { input: 's = "bbbbb"', output: '1', explanation: 'The answer is "b", with the length of 1.' },
      { input: 's = "pwwkew"', output: '3', explanation: 'The answer is "wke", with the length of 3.' }
    ],
    hints: [
      'Use sliding window technique.',
      'Track character positions with a hash map.',
      'Move the left pointer when you find a duplicate.'
    ],
    starterCode: {
      javascript: 'function lengthOfLongestSubstring(s) {\n  // Your code here\n  \n}',
      python: 'def lengthOfLongestSubstring(s):\n    # Your code here\n    pass',
      cpp: 'class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Your code here\n    }\n};',
      java: 'class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Your code here\n    }\n}'
    },
    testCases: [
      { input: '"abcabcbb"', expected: '3' },
      { input: '"bbbbb"', expected: '1' },
      { input: '"pwwkew"', expected: '3' },
      { input: '""', expected: '0', isHidden: true }
    ],
    xpReward: 100,
    bpReward: 30,
    timeLimit: 20,
    memoryLimit: '256 MB',
    participants: 15234,
    solvedBy: 8765,
    isSolved: false
  },
  {
    id: 'arena-4',
    title: 'Container With Most Water',
    difficulty: 'medium',
    category: 'Two Pointers',
    description: 'You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the ith line are `(i, 0)` and `(i, height[i])`.\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.',
    inputFormat: 'Array of integers representing heights',
    outputFormat: 'Integer (maximum area)',
    constraints: [
      'n == height.length',
      '2 <= n <= 10^5',
      '0 <= height[i] <= 10^4'
    ],
    examples: [
      { input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'The vertical lines at index 1 and 8 form a container with max area.' },
      { input: 'height = [1,1]', output: '1' }
    ],
    hints: [
      'Start with the widest container (first and last line).',
      'Move the pointer pointing to the shorter line inward.',
      'The area is limited by the shorter line.'
    ],
    starterCode: {
      javascript: 'function maxArea(height) {\n  // Your code here\n  \n}',
      python: 'def maxArea(height):\n    # Your code here\n    pass',
      cpp: 'class Solution {\npublic:\n    int maxArea(vector<int>& height) {\n        // Your code here\n    }\n};',
      java: 'class Solution {\n    public int maxArea(int[] height) {\n        // Your code here\n    }\n}'
    },
    testCases: [
      { input: '[1,8,6,2,5,4,8,3,7]', expected: '49' },
      { input: '[1,1]', expected: '1' },
      { input: '[4,3,2,1,4]', expected: '16', isHidden: true }
    ],
    xpReward: 120,
    bpReward: 35,
    timeLimit: 20,
    memoryLimit: '256 MB',
    participants: 8765,
    solvedBy: 4532,
    isSolved: false
  },
  {
    id: 'arena-5',
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'medium',
    category: 'Trees',
    description: 'Given the root of a binary tree, return the level order traversal of its nodes\' values. (i.e., from left to right, level by level).',
    inputFormat: 'Root of binary tree (array representation)',
    outputFormat: '2D array of node values by level',
    constraints: [
      'The number of nodes in the tree is in the range [0, 2000].',
      '-1000 <= Node.val <= 1000'
    ],
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' },
      { input: 'root = [1]', output: '[[1]]' },
      { input: 'root = []', output: '[]' }
    ],
    hints: [
      'Use BFS with a queue.',
      'Process all nodes at the current level before moving to the next.',
      'Track the number of nodes at each level.'
    ],
    starterCode: {
      javascript: 'function levelOrder(root) {\n  // Your code here\n  \n}',
      python: 'def levelOrder(root):\n    # Your code here\n    pass',
      cpp: 'class Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        // Your code here\n    }\n};',
      java: 'class Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        // Your code here\n    }\n}'
    },
    testCases: [
      { input: '[3,9,20,null,null,15,7]', expected: '[[3],[9,20],[15,7]]' },
      { input: '[1]', expected: '[[1]]' },
      { input: '[]', expected: '[]' }
    ],
    xpReward: 110,
    bpReward: 30,
    timeLimit: 20,
    memoryLimit: '256 MB',
    participants: 7654,
    solvedBy: 4321,
    isSolved: false
  },
  {
    id: 'arena-6',
    title: 'Coin Change',
    difficulty: 'medium',
    category: 'Dynamic Programming',
    description: 'You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.\n\nYou may assume that you have an infinite number of each kind of coin.',
    inputFormat: 'Array of coin denominations and target amount',
    outputFormat: 'Minimum number of coins or -1',
    constraints: [
      '1 <= coins.length <= 12',
      '1 <= coins[i] <= 2^31 - 1',
      '0 <= amount <= 10^4'
    ],
    examples: [
      { input: 'coins = [1,2,5], amount = 11', output: '3', explanation: '11 = 5 + 5 + 1' },
      { input: 'coins = [2], amount = 3', output: '-1' },
      { input: 'coins = [1], amount = 0', output: '0' }
    ],
    hints: [
      'Think about this as a dynamic programming problem.',
      'dp[i] represents the minimum coins needed for amount i.',
      'For each coin, check if using it reduces the number of coins needed.'
    ],
    starterCode: {
      javascript: 'function coinChange(coins, amount) {\n  // Your code here\n  \n}',
      python: 'def coinChange(coins, amount):\n    # Your code here\n    pass',
      cpp: 'class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        // Your code here\n    }\n};',
      java: 'class Solution {\n    public int coinChange(int[] coins, int amount) {\n        // Your code here\n    }\n}'
    },
    testCases: [
      { input: '[1,2,5], 11', expected: '3' },
      { input: '[2], 3', expected: '-1' },
      { input: '[1], 0', expected: '0' },
      { input: '[1,5,10,25], 63', expected: '6', isHidden: true }
    ],
    xpReward: 130,
    bpReward: 40,
    timeLimit: 25,
    memoryLimit: '256 MB',
    participants: 9876,
    solvedBy: 4567,
    isSolved: false
  },
  {
    id: 'arena-7',
    title: 'Merge K Sorted Lists',
    difficulty: 'hard',
    category: 'Linked List',
    description: 'You are given an array of `k` linked-lists `lists`, each linked-list is sorted in ascending order.\n\nMerge all the linked-lists into one sorted linked-list and return it.',
    inputFormat: 'Array of k sorted linked lists',
    outputFormat: 'Single merged sorted linked list',
    constraints: [
      'k == lists.length',
      '0 <= k <= 10^4',
      '0 <= lists[i].length <= 500',
      '-10^4 <= lists[i][j] <= 10^4'
    ],
    examples: [
      { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' },
      { input: 'lists = []', output: '[]' },
      { input: 'lists = [[]]', output: '[]' }
    ],
    hints: [
      'Consider using a min-heap/priority queue.',
      'Divide and conquer approach also works.',
      'Compare heads of all lists and pick the smallest.'
    ],
    starterCode: {
      javascript: 'function mergeKLists(lists) {\n  // Your code here\n  \n}',
      python: 'def mergeKLists(lists):\n    # Your code here\n    pass',
      cpp: 'class Solution {\npublic:\n    ListNode* mergeKLists(vector<ListNode*>& lists) {\n        // Your code here\n    }\n};',
      java: 'class Solution {\n    public ListNode mergeKLists(ListNode[] lists) {\n        // Your code here\n    }\n}'
    },
    testCases: [
      { input: '[[1,4,5],[1,3,4],[2,6]]', expected: '[1,1,2,3,4,4,5,6]' },
      { input: '[]', expected: '[]' },
      { input: '[[]]', expected: '[]' }
    ],
    xpReward: 200,
    bpReward: 60,
    timeLimit: 30,
    memoryLimit: '256 MB',
    participants: 6543,
    solvedBy: 2345,
    isSolved: false
  },
  {
    id: 'arena-8',
    title: 'Trapping Rain Water',
    difficulty: 'hard',
    category: 'Two Pointers',
    description: 'Given `n` non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    inputFormat: 'Array of non-negative integers representing heights',
    outputFormat: 'Integer (total water trapped)',
    constraints: [
      'n == height.length',
      '1 <= n <= 2 * 10^4',
      '0 <= height[i] <= 10^5'
    ],
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: 'The elevation map can trap 6 units of rain water.' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' }
    ],
    hints: [
      'Water at any position depends on max heights to its left and right.',
      'Two pointers from both ends can optimize to O(1) space.',
      'Track max height from left and right as you go.'
    ],
    starterCode: {
      javascript: 'function trap(height) {\n  // Your code here\n  \n}',
      python: 'def trap(height):\n    # Your code here\n    pass',
      cpp: 'class Solution {\npublic:\n    int trap(vector<int>& height) {\n        // Your code here\n    }\n};',
      java: 'class Solution {\n    public int trap(int[] height) {\n        // Your code here\n    }\n}'
    },
    testCases: [
      { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', expected: '6' },
      { input: '[4,2,0,3,2,5]', expected: '9' },
      { input: '[5,4,1,2]', expected: '1', isHidden: true }
    ],
    xpReward: 220,
    bpReward: 70,
    timeLimit: 30,
    memoryLimit: '256 MB',
    participants: 5432,
    solvedBy: 1876,
    isSolved: false
  },
  {
    id: 'arena-9',
    title: 'Word Ladder',
    difficulty: 'hard',
    category: 'Graph BFS',
    description: 'A transformation sequence from word `beginWord` to word `endWord` using a dictionary `wordList` is a sequence of words `beginWord -> s1 -> s2 -> ... -> sk` such that:\n\n- Every adjacent pair of words differs by a single letter.\n- Every `si` for 1 <= i <= k is in `wordList`.\n- `beginWord` does not need to be in `wordList`.\n\nGiven two words, `beginWord` and `endWord`, and a dictionary `wordList`, return the number of words in the shortest transformation sequence from `beginWord` to `endWord`, or 0 if no such sequence exists.',
    inputFormat: 'beginWord, endWord, wordList',
    outputFormat: 'Length of shortest transformation sequence',
    constraints: [
      '1 <= beginWord.length <= 10',
      'endWord.length == beginWord.length',
      '1 <= wordList.length <= 5000'
    ],
    examples: [
      { input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]', output: '5', explanation: 'hit -> hot -> dot -> dog -> cog' }
    ],
    hints: [
      'Model this as a graph problem where words are nodes.',
      'Use BFS to find the shortest path.',
      'Use wildcard patterns to find neighbors efficiently.'
    ],
    starterCode: {
      javascript: 'function ladderLength(beginWord, endWord, wordList) {\n  // Your code here\n  \n}',
      python: 'def ladderLength(beginWord, endWord, wordList):\n    # Your code here\n    pass',
      cpp: 'class Solution {\npublic:\n    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {\n        // Your code here\n    }\n};',
      java: 'class Solution {\n    public int ladderLength(String beginWord, String endWord, List<String> wordList) {\n        // Your code here\n    }\n}'
    },
    testCases: [
      { input: '"hit", "cog", ["hot","dot","dog","lot","log","cog"]', expected: '5' },
      { input: '"hit", "cog", ["hot","dot","dog","lot","log"]', expected: '0' }
    ],
    xpReward: 250,
    bpReward: 80,
    timeLimit: 35,
    memoryLimit: '512 MB',
    participants: 4321,
    solvedBy: 1234,
    isSolved: false
  }
];

// DSA Battles
export const dsaBattles: DSABattle[] = [
  {
    id: 'battle-1',
    type: '1v1',
    problemId: 'arena-1',
    problemTitle: 'Two Sum',
    difficulty: 'easy',
    status: 'active',
    participants: [
      { id: 'user-1', username: 'CodeNinja', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CodeNinja', status: 'solving', attempts: 1 },
      { id: 'user-current', username: 'You', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CurrentUser', status: 'solving', attempts: 0 }
    ],
    maxParticipants: 2,
    timeLimit: 15,
    startTime: new Date(),
    xpReward: 100,
    bpReward: 30
  },
  {
    id: 'battle-2',
    type: 'group',
    problemId: 'arena-3',
    problemTitle: 'Longest Substring',
    difficulty: 'medium',
    status: 'waiting',
    participants: [
      { id: 'user-2', username: 'AlgoMaster', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AlgoMaster', status: 'solving', attempts: 0 },
      { id: 'user-3', username: 'ByteWarrior', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ByteWarrior', status: 'solving', attempts: 0 }
    ],
    maxParticipants: 5,
    timeLimit: 25,
    xpReward: 200,
    bpReward: 60
  },
  {
    id: 'battle-3',
    type: 'tournament',
    problemId: 'arena-7',
    problemTitle: 'Merge K Sorted Lists',
    difficulty: 'hard',
    status: 'waiting',
    participants: [
      { id: 'user-4', username: 'ProCoder', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ProCoder', status: 'solving', attempts: 0 }
    ],
    maxParticipants: 8,
    timeLimit: 40,
    xpReward: 500,
    bpReward: 150
  },
  {
    id: 'battle-4',
    type: '1v1',
    problemId: 'arena-2',
    problemTitle: 'Valid Parentheses',
    difficulty: 'easy',
    status: 'completed',
    participants: [
      { id: 'user-5', username: 'StackHero', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=StackHero', status: 'submitted', attempts: 2, solveTime: 480, rank: 2 },
      { id: 'user-current', username: 'You', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CurrentUser', status: 'submitted', attempts: 1, solveTime: 320, rank: 1 }
    ],
    maxParticipants: 2,
    timeLimit: 15,
    winner: 'user-current',
    xpReward: 100,
    bpReward: 30
  }
];

// Enhanced Power-Ups
export const arenaPowerUps: PowerUp[] = [
  {
    id: 'powerup-1',
    name: 'Time Freeze',
    icon: '⏳',
    description: 'Pauses the penalty timer for 5 minutes',
    effect: 'No HP loss for missed check-ins during freeze period',
    cooldown: 24,
    isLocked: false,
    requiredLevel: 1,
    usesRemaining: 2,
    category: 'time'
  },
  {
    id: 'powerup-2',
    name: 'Shield Day',
    icon: '🛡',
    description: 'Protects your HP for one full day',
    effect: 'Immune to all HP damage for 24 hours',
    cooldown: 72,
    isLocked: false,
    requiredLevel: 3,
    usesRemaining: 1,
    category: 'protection'
  },
  {
    id: 'powerup-3',
    name: 'Double XP',
    icon: '⚡',
    description: 'Double XP on your next solved problem',
    effect: '2x XP reward on next successful submission',
    cooldown: 48,
    isLocked: false,
    requiredLevel: 2,
    usesRemaining: 3,
    category: 'boost'
  },
  {
    id: 'powerup-4',
    name: 'Revive Token',
    icon: '❤️',
    description: 'Rejoin a battle after elimination',
    effect: 'Restore 50% HP and continue the battle',
    cooldown: 168, // 1 week
    isLocked: true,
    requiredLevel: 5,
    usesRemaining: 0,
    category: 'revival'
  },
  {
    id: 'powerup-5',
    name: 'Hint Reveal',
    icon: '💡',
    description: 'Reveals an extra hint for the current problem',
    effect: 'Unlock one additional hint without penalty',
    cooldown: 12,
    isLocked: false,
    requiredLevel: 1,
    usesRemaining: 5,
    category: 'boost'
  },
  {
    id: 'powerup-6',
    name: 'Streak Saver',
    icon: '🔥',
    description: 'Protects your streak from breaking once',
    effect: 'Streak continues even if you miss a day',
    cooldown: 168,
    isLocked: true,
    requiredLevel: 7,
    usesRemaining: 0,
    category: 'protection'
  }
];

// Enhanced Badges
export const arenaBadges: ArenaBadge[] = [
  {
    id: 'badge-1',
    name: 'Consistency King',
    icon: '👑',
    description: 'Maintained a 30-day coding streak',
    requirement: '30-day streak',
    isUnlocked: false,
    xpBonus: 1000,
    rarity: 'legendary'
  },
  {
    id: 'badge-2',
    name: 'DSA Destroyer',
    icon: '💀',
    description: 'Solved 100 DSA problems',
    requirement: '100 problems solved',
    isUnlocked: false,
    xpBonus: 800,
    rarity: 'epic'
  },
  {
    id: 'badge-3',
    name: 'Comeback Legend',
    icon: '🦅',
    description: 'Won a battle after being down to 10% HP',
    requirement: 'Epic comeback victory',
    isUnlocked: true,
    xpBonus: 500,
    rarity: 'epic',
    unlockedAt: new Date('2024-01-15')
  },
  {
    id: 'badge-4',
    name: 'Night Owl',
    icon: '🦉',
    description: 'Solved 20 problems between midnight and 5 AM',
    requirement: '20 late-night solves',
    isUnlocked: true,
    xpBonus: 300,
    rarity: 'rare',
    unlockedAt: new Date('2024-02-20')
  },
  {
    id: 'badge-5',
    name: 'Early Bird',
    icon: '🐦',
    description: 'Solved 20 problems before 7 AM',
    requirement: '20 early morning solves',
    isUnlocked: false,
    xpBonus: 300,
    rarity: 'rare'
  },
  {
    id: 'badge-6',
    name: 'Speed Demon',
    icon: '⚡',
    description: 'Solved a hard problem in under 10 minutes',
    requirement: 'Hard problem < 10 min',
    isUnlocked: false,
    xpBonus: 600,
    rarity: 'epic'
  },
  {
    id: 'badge-7',
    name: 'Battle Master',
    icon: '⚔️',
    description: 'Won 50 1v1 battles',
    requirement: '50 battle wins',
    isUnlocked: true,
    xpBonus: 700,
    rarity: 'epic',
    unlockedAt: new Date('2024-03-01')
  },
  {
    id: 'badge-8',
    name: 'First Blood',
    icon: '🎯',
    description: 'Solved your first problem',
    requirement: 'First solve',
    isUnlocked: true,
    xpBonus: 50,
    rarity: 'common',
    unlockedAt: new Date('2024-01-01')
  },
  {
    id: 'badge-9',
    name: 'Array Master',
    icon: '📊',
    description: 'Solved 25 array problems',
    requirement: '25 array problems',
    isUnlocked: true,
    xpBonus: 400,
    rarity: 'rare',
    unlockedAt: new Date('2024-02-15')
  },
  {
    id: 'badge-10',
    name: 'Graph Explorer',
    icon: '🌐',
    description: 'Solved 15 graph problems',
    requirement: '15 graph problems',
    isUnlocked: false,
    xpBonus: 500,
    rarity: 'epic'
  }
];

// Team Battles
export const teamBattles: TeamBattle[] = [
  {
    id: 'team-1',
    teamName: 'Code Crusaders',
    collegeName: 'MIT',
    members: [
      { id: 't1-1', username: 'Alice', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice', status: 'submitted', attempts: 2 },
      { id: 't1-2', username: 'Bob', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob', status: 'solving', attempts: 1 },
      { id: 't1-3', username: 'Charlie', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie', status: 'submitted', attempts: 1 }
    ],
    totalHp: 85,
    maxHp: 100,
    totalXp: 4500,
    rank: 1
  },
  {
    id: 'team-2',
    teamName: 'Binary Beasts',
    collegeName: 'Stanford',
    members: [
      { id: 't2-1', username: 'David', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David', status: 'submitted', attempts: 1 },
      { id: 't2-2', username: 'Eve', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Eve', status: 'solving', attempts: 0 }
    ],
    totalHp: 72,
    maxHp: 100,
    totalXp: 3800,
    rank: 2
  },
  {
    id: 'team-3',
    teamName: 'Algo Avengers',
    collegeName: 'Harvard',
    members: [
      { id: 't3-1', username: 'Frank', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Frank', status: 'failed', attempts: 3 },
      { id: 't3-2', username: 'Grace', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Grace', status: 'submitted', attempts: 2 },
      { id: 't3-3', username: 'Henry', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Henry', status: 'solving', attempts: 1 },
      { id: 't3-4', username: 'Ivy', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ivy', status: 'submitted', attempts: 1 }
    ],
    totalHp: 65,
    maxHp: 100,
    totalXp: 3200,
    rank: 3
  }
];

// AI Feedback mock data
export const mockAIFeedback: AIFeedback = {
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  optimizationHints: [
    'Consider using a single-pass approach to reduce time complexity',
    'You can optimize space by using the two-pointer technique',
    'Early termination when target is found can improve average case'
  ],
  edgeCaseWarnings: [
    'Handle empty array input',
    'Consider duplicate values in the array',
    'Check for negative numbers if applicable'
  ],
  codeQuality: 'good',
  score: 85
};

// Player levels
export const playerLevels = [
  { level: 1, name: 'Novice', xpRequired: 0, perks: ['Basic problems access'] },
  { level: 2, name: 'Apprentice', xpRequired: 500, perks: ['Double XP power-up'] },
  { level: 3, name: 'Coder', xpRequired: 1500, perks: ['Shield Day power-up'] },
  { level: 4, name: 'Developer', xpRequired: 3500, perks: ['Group battles access'] },
  { level: 5, name: 'Engineer', xpRequired: 6500, perks: ['Revive Token power-up'] },
  { level: 6, name: 'Architect', xpRequired: 10500, perks: ['Tournament access'] },
  { level: 7, name: 'Master', xpRequired: 16000, perks: ['Streak Saver power-up'] },
  { level: 8, name: 'Grandmaster', xpRequired: 25000, perks: ['Custom avatar skins'] },
  { level: 9, name: 'Legend', xpRequired: 40000, perks: ['Exclusive battles'] },
  { level: 10, name: 'Mythic', xpRequired: 60000, perks: ['All perks unlocked'] }
];

// Topic filters
export const topicFilters = [
  'All Topics',
  'Arrays',
  'Strings',
  'Linked List',
  'Stack',
  'Queue',
  'Trees',
  'Graphs',
  'Dynamic Programming',
  'Two Pointers',
  'Sliding Window',
  'Binary Search',
  'Recursion',
  'Backtracking',
  'Greedy',
  'Math'
];
