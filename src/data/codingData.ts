// Coding Arena Mock Data

export interface CodingLanguage {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  problemCount: number;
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

export const codingLanguages: CodingLanguage[] = [
  {
    id: 'cpp',
    name: 'C++',
    icon: '⚡',
    description: 'High-performance systems programming with powerful abstractions',
    color: 'hsl(200, 80%, 50%)',
    problemCount: 45,
  },
  {
    id: 'java',
    name: 'Java',
    icon: '☕',
    description: 'Enterprise-grade object-oriented programming',
    color: 'hsl(15, 85%, 55%)',
    problemCount: 42,
  },
  {
    id: 'python',
    name: 'Python',
    icon: '🐍',
    description: 'Clean, readable code for rapid development',
    color: 'hsl(55, 70%, 50%)',
    problemCount: 50,
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    icon: '🌐',
    description: 'Dynamic scripting for web and beyond',
    color: 'hsl(50, 90%, 55%)',
    problemCount: 48,
  },
];

export const codingProblems: CodingProblem[] = [
  // C++ Problems
  {
    id: 'cpp-1',
    title: 'Two Sum',
    difficulty: 'Easy',
    xp: 50,
    language: 'cpp',
    topic: 'Arrays',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    inputFormat: 'First line contains n (size of array) and target. Second line contains n space-separated integers.',
    outputFormat: 'Two space-separated integers representing the indices.',
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
      },
    ],
    testCases: [
      { input: '[2,7,11,15]\n9', expected: '[0,1]' },
      { input: '[3,2,4]\n6', expected: '[1,2]' },
      { input: '[3,3]\n6', expected: '[0,1]' },
    ],
    starterCode: {
      cpp: '#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // TODO: Implement solution\n        return {};\n    }\n};',
      java: 'import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // TODO: Implement solution\n        return new int[]{};\n    }\n}',
      python: 'class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        # TODO: Implement solution\n        pass',
      javascript: '/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nvar twoSum = function(nums, target) {\n    // TODO: Implement solution\n    return [];\n};',
    },
  },
  {
    id: 'cpp-2',
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    xp: 60,
    language: 'cpp',
    topic: 'Linked Lists',
    description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
    constraints: [
      'The number of nodes in the list is the range [0, 5000].',
      '-5000 <= Node.val <= 5000',
    ],
    inputFormat: 'A linked list represented as space-separated values.',
    outputFormat: 'The reversed linked list.',
    examples: [
      {
        input: 'head = [1,2,3,4,5]',
        output: '[5,4,3,2,1]',
      },
    ],
    testCases: [
      { input: '[1,2,3,4,5]', expected: '[5,4,3,2,1]' },
      { input: '[1,2]', expected: '[2,1]' },
      { input: '[]', expected: '[]' },
    ],
    starterCode: {
      cpp: '// Definition for singly-linked list.\nstruct ListNode {\n    int val;\n    ListNode *next;\n    ListNode() : val(0), next(nullptr) {}\n    ListNode(int x) : val(x), next(nullptr) {}\n};\n\nclass Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        // TODO: Implement solution\n        return nullptr;\n    }\n};',
      java: '// Definition for singly-linked list.\nclass ListNode {\n    int val;\n    ListNode next;\n    ListNode() {}\n    ListNode(int val) { this.val = val; }\n}\n\nclass Solution {\n    public ListNode reverseList(ListNode head) {\n        // TODO: Implement solution\n        return null;\n    }\n}',
      python: '# Definition for singly-linked list.\nclass ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\nclass Solution:\n    def reverseList(self, head: ListNode) -> ListNode:\n        # TODO: Implement solution\n        pass',
      javascript: '// Definition for singly-linked list.\nfunction ListNode(val, next) {\n    this.val = (val===undefined ? 0 : val)\n    this.next = (next===undefined ? null : next)\n}\n\n/**\n * @param {ListNode} head\n * @return {ListNode}\n */\nvar reverseList = function(head) {\n    // TODO: Implement solution\n    return null;\n};',
    },
  },
  {
    id: 'cpp-3',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    xp: 100,
    language: 'cpp',
    topic: 'Dynamic Programming',
    description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.',
    constraints: [
      '1 <= nums.length <= 10^5',
      '-10^4 <= nums[i] <= 10^4',
    ],
    inputFormat: 'An array of integers.',
    outputFormat: 'A single integer representing the maximum subarray sum.',
    examples: [
      {
        input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]',
        output: '6',
        explanation: 'The subarray [4,-1,2,1] has the largest sum 6.',
      },
    ],
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expected: '6' },
      { input: '[1]', expected: '1' },
      { input: '[5,4,-1,7,8]', expected: '23' },
    ],
    starterCode: {
      cpp: '#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        // TODO: Implement Kadane\'s algorithm\n        return 0;\n    }\n};',
      java: 'class Solution {\n    public int maxSubArray(int[] nums) {\n        // TODO: Implement Kadane\'s algorithm\n        return 0;\n    }\n}',
      python: 'class Solution:\n    def maxSubArray(self, nums: list[int]) -> int:\n        # TODO: Implement Kadane\'s algorithm\n        pass',
      javascript: '/**\n * @param {number[]} nums\n * @return {number}\n */\nvar maxSubArray = function(nums) {\n    // TODO: Implement Kadane\'s algorithm\n    return 0;\n};',
    },
  },
  {
    id: 'cpp-4',
    title: 'Merge K Sorted Lists',
    difficulty: 'Hard',
    xp: 200,
    language: 'cpp',
    topic: 'Linked Lists',
    description: 'You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.',
    constraints: [
      'k == lists.length',
      '0 <= k <= 10^4',
      '0 <= lists[i].length <= 500',
      '-10^4 <= lists[i][j] <= 10^4',
    ],
    inputFormat: 'An array of k sorted linked lists.',
    outputFormat: 'A single sorted linked list.',
    examples: [
      {
        input: 'lists = [[1,4,5],[1,3,4],[2,6]]',
        output: '[1,1,2,3,4,4,5,6]',
      },
    ],
    testCases: [
      { input: '[[1,4,5],[1,3,4],[2,6]]', expected: '[1,1,2,3,4,4,5,6]' },
      { input: '[]', expected: '[]' },
      { input: '[[]]', expected: '[]' },
    ],
    starterCode: {
      cpp: '#include <vector>\n#include <queue>\nusing namespace std;\n\nstruct ListNode {\n    int val;\n    ListNode *next;\n    ListNode() : val(0), next(nullptr) {}\n    ListNode(int x) : val(x), next(nullptr) {}\n};\n\nclass Solution {\npublic:\n    ListNode* mergeKLists(vector<ListNode*>& lists) {\n        // TODO: Use min-heap approach\n        return nullptr;\n    }\n};',
      java: 'import java.util.*;\n\nclass ListNode {\n    int val;\n    ListNode next;\n    ListNode() {}\n    ListNode(int val) { this.val = val; }\n}\n\nclass Solution {\n    public ListNode mergeKLists(ListNode[] lists) {\n        // TODO: Use min-heap approach\n        return null;\n    }\n}',
      python: 'import heapq\nfrom typing import List, Optional\n\nclass ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\nclass Solution:\n    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:\n        # TODO: Use min-heap approach\n        pass',
      javascript: 'function ListNode(val, next) {\n    this.val = (val===undefined ? 0 : val)\n    this.next = (next===undefined ? null : next)\n}\n\n/**\n * @param {ListNode[]} lists\n * @return {ListNode}\n */\nvar mergeKLists = function(lists) {\n    // TODO: Use min-heap approach\n    return null;\n};',
    },
  },
  // Java Problems
  {
    id: 'java-1',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    xp: 50,
    language: 'java',
    topic: 'Strings',
    description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets. Open brackets must be closed in the correct order.',
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only \'()[]{}\'.',
    ],
    inputFormat: 'A string containing parentheses.',
    outputFormat: 'true or false.',
    examples: [
      {
        input: 's = "()"',
        output: 'true',
      },
      {
        input: 's = "()[]{}"',
        output: 'true',
      },
      {
        input: 's = "(]"',
        output: 'false',
      },
    ],
    testCases: [
      { input: '()', expected: 'true' },
      { input: '()[]{}', expected: 'true' },
      { input: '(]', expected: 'false' },
    ],
    starterCode: {
      cpp: '#include <string>\n#include <stack>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isValid(string s) {\n        // TODO: Use stack approach\n        return false;\n    }\n};',
      java: 'import java.util.*;\n\nclass Solution {\n    public boolean isValid(String s) {\n        // TODO: Use stack approach\n        return false;\n    }\n}',
      python: 'class Solution:\n    def isValid(self, s: str) -> bool:\n        # TODO: Use stack approach\n        pass',
      javascript: '/**\n * @param {string} s\n * @return {boolean}\n */\nvar isValid = function(s) {\n    // TODO: Use stack approach\n    return false;\n};',
    },
  },
  {
    id: 'java-2',
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    xp: 100,
    language: 'java',
    topic: 'Trees',
    description: 'Given the root of a binary tree, return the level order traversal of its nodes\' values. (i.e., from left to right, level by level).',
    constraints: [
      'The number of nodes in the tree is in the range [0, 2000].',
      '-1000 <= Node.val <= 1000',
    ],
    inputFormat: 'A binary tree root node.',
    outputFormat: 'A 2D array of level order traversal.',
    examples: [
      {
        input: 'root = [3,9,20,null,null,15,7]',
        output: '[[3],[9,20],[15,7]]',
      },
    ],
    testCases: [
      { input: '[3,9,20,null,null,15,7]', expected: '[[3],[9,20],[15,7]]' },
      { input: '[1]', expected: '[[1]]' },
      { input: '[]', expected: '[]' },
    ],
    starterCode: {
      cpp: '#include <vector>\n#include <queue>\nusing namespace std;\n\nstruct TreeNode {\n    int val;\n    TreeNode *left;\n    TreeNode *right;\n    TreeNode() : val(0), left(nullptr), right(nullptr) {}\n    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n};\n\nclass Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        // TODO: Use BFS\n        return {};\n    }\n};',
      java: 'import java.util.*;\n\nclass TreeNode {\n    int val;\n    TreeNode left;\n    TreeNode right;\n    TreeNode() {}\n    TreeNode(int val) { this.val = val; }\n}\n\nclass Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        // TODO: Use BFS\n        return new ArrayList<>();\n    }\n}',
      python: 'from typing import List, Optional\nfrom collections import deque\n\nclass TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\nclass Solution:\n    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:\n        # TODO: Use BFS\n        pass',
      javascript: 'function TreeNode(val, left, right) {\n    this.val = (val===undefined ? 0 : val)\n    this.left = (left===undefined ? null : left)\n    this.right = (right===undefined ? null : right)\n}\n\n/**\n * @param {TreeNode} root\n * @return {number[][]}\n */\nvar levelOrder = function(root) {\n    // TODO: Use BFS\n    return [];\n};',
    },
  },
  // Python Problems
  {
    id: 'python-1',
    title: 'Palindrome Number',
    difficulty: 'Easy',
    xp: 40,
    language: 'python',
    topic: 'Math',
    description: 'Given an integer x, return true if x is a palindrome, and false otherwise.',
    constraints: [
      '-2^31 <= x <= 2^31 - 1',
    ],
    inputFormat: 'An integer x.',
    outputFormat: 'true or false.',
    examples: [
      {
        input: 'x = 121',
        output: 'true',
        explanation: '121 reads as 121 from left to right and from right to left.',
      },
      {
        input: 'x = -121',
        output: 'false',
        explanation: 'From left to right, it reads -121. From right to left, it becomes 121-.',
      },
    ],
    testCases: [
      { input: '121', expected: 'true' },
      { input: '-121', expected: 'false' },
      { input: '10', expected: 'false' },
    ],
    starterCode: {
      cpp: 'class Solution {\npublic:\n    bool isPalindrome(int x) {\n        // TODO: Implement solution\n        return false;\n    }\n};',
      java: 'class Solution {\n    public boolean isPalindrome(int x) {\n        // TODO: Implement solution\n        return false;\n    }\n}',
      python: 'class Solution:\n    def isPalindrome(self, x: int) -> bool:\n        # TODO: Implement solution\n        pass',
      javascript: '/**\n * @param {number} x\n * @return {boolean}\n */\nvar isPalindrome = function(x) {\n    // TODO: Implement solution\n    return false;\n};',
    },
  },
  {
    id: 'python-2',
    title: 'Longest Common Subsequence',
    difficulty: 'Medium',
    xp: 120,
    language: 'python',
    topic: 'Dynamic Programming',
    description: 'Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.',
    constraints: [
      '1 <= text1.length, text2.length <= 1000',
      'text1 and text2 consist of only lowercase English characters.',
    ],
    inputFormat: 'Two strings text1 and text2.',
    outputFormat: 'An integer representing the length of LCS.',
    examples: [
      {
        input: 'text1 = "abcde", text2 = "ace"',
        output: '3',
        explanation: 'The longest common subsequence is "ace" and its length is 3.',
      },
    ],
    testCases: [
      { input: 'abcde\nace', expected: '3' },
      { input: 'abc\nabc', expected: '3' },
      { input: 'abc\ndef', expected: '0' },
    ],
    starterCode: {
      cpp: '#include <string>\n#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int longestCommonSubsequence(string text1, string text2) {\n        // TODO: Use DP approach\n        return 0;\n    }\n};',
      java: 'class Solution {\n    public int longestCommonSubsequence(String text1, String text2) {\n        // TODO: Use DP approach\n        return 0;\n    }\n}',
      python: 'class Solution:\n    def longestCommonSubsequence(self, text1: str, text2: str) -> int:\n        # TODO: Use DP approach\n        pass',
      javascript: '/**\n * @param {string} text1\n * @param {string} text2\n * @return {number}\n */\nvar longestCommonSubsequence = function(text1, text2) {\n    // TODO: Use DP approach\n    return 0;\n};',
    },
  },
  // JavaScript Problems
  {
    id: 'js-1',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    xp: 50,
    language: 'javascript',
    topic: 'Dynamic Programming',
    description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
    constraints: [
      '1 <= n <= 45',
    ],
    inputFormat: 'An integer n.',
    outputFormat: 'The number of distinct ways to climb to the top.',
    examples: [
      {
        input: 'n = 2',
        output: '2',
        explanation: 'There are two ways: 1+1 and 2.',
      },
      {
        input: 'n = 3',
        output: '3',
        explanation: 'There are three ways: 1+1+1, 1+2, and 2+1.',
      },
    ],
    testCases: [
      { input: '2', expected: '2' },
      { input: '3', expected: '3' },
      { input: '5', expected: '8' },
    ],
    starterCode: {
      cpp: 'class Solution {\npublic:\n    int climbStairs(int n) {\n        // TODO: Use DP or Fibonacci approach\n        return 0;\n    }\n};',
      java: 'class Solution {\n    public int climbStairs(int n) {\n        // TODO: Use DP or Fibonacci approach\n        return 0;\n    }\n}',
      python: 'class Solution:\n    def climbStairs(self, n: int) -> int:\n        # TODO: Use DP or Fibonacci approach\n        pass',
      javascript: '/**\n * @param {number} n\n * @return {number}\n */\nvar climbStairs = function(n) {\n    // TODO: Use DP or Fibonacci approach\n    return 0;\n};',
    },
  },
  {
    id: 'js-2',
    title: 'Word Search',
    difficulty: 'Medium',
    xp: 100,
    language: 'javascript',
    topic: 'Graphs',
    description: 'Given an m x n grid of characters board and a string word, return true if word exists in the grid. The word can be constructed from letters of sequentially adjacent cells.',
    constraints: [
      'm == board.length',
      'n = board[i].length',
      '1 <= m, n <= 6',
      '1 <= word.length <= 15',
    ],
    inputFormat: 'A 2D grid and a target word.',
    outputFormat: 'true or false.',
    examples: [
      {
        input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"',
        output: 'true',
      },
    ],
    testCases: [
      { input: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]\nABCCED', expected: 'true' },
      { input: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]\nSEE', expected: 'true' },
      { input: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]\nABCB', expected: 'false' },
    ],
    starterCode: {
      cpp: '#include <vector>\n#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool exist(vector<vector<char>>& board, string word) {\n        // TODO: Use DFS backtracking\n        return false;\n    }\n};',
      java: 'class Solution {\n    public boolean exist(char[][] board, String word) {\n        // TODO: Use DFS backtracking\n        return false;\n    }\n}',
      python: 'from typing import List\n\nclass Solution:\n    def exist(self, board: List[List[str]], word: str) -> bool:\n        # TODO: Use DFS backtracking\n        pass',
      javascript: '/**\n * @param {character[][]} board\n * @param {string} word\n * @return {boolean}\n */\nvar exist = function(board, word) {\n    // TODO: Use DFS backtracking\n    return false;\n};',
    },
  },
  {
    id: 'js-3',
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    xp: 200,
    language: 'javascript',
    topic: 'Arrays',
    description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    constraints: [
      'n == height.length',
      '1 <= n <= 2 * 10^4',
      '0 <= height[i] <= 10^5',
    ],
    inputFormat: 'An array of non-negative integers.',
    outputFormat: 'The total amount of water trapped.',
    examples: [
      {
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        output: '6',
        explanation: 'The elevation map can trap 6 units of rain water.',
      },
    ],
    testCases: [
      { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', expected: '6' },
      { input: '[4,2,0,3,2,5]', expected: '9' },
    ],
    starterCode: {
      cpp: '#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int trap(vector<int>& height) {\n        // TODO: Use two-pointer approach\n        return 0;\n    }\n};',
      java: 'class Solution {\n    public int trap(int[] height) {\n        // TODO: Use two-pointer approach\n        return 0;\n    }\n}',
      python: 'from typing import List\n\nclass Solution:\n    def trap(self, height: List[int]) -> int:\n        # TODO: Use two-pointer approach\n        pass',
      javascript: '/**\n * @param {number[]} height\n * @return {number}\n */\nvar trap = function(height) {\n    // TODO: Use two-pointer approach\n    return 0;\n};',
    },
  },
];

export const topicFilters = ['Arrays', 'Strings', 'Linked Lists', 'Trees', 'Graphs', 'Dynamic Programming', 'Math'];

// Helper to get problems by language
export function getProblemsByLanguage(language: string): CodingProblem[] {
  return codingProblems.filter(p => p.language === language);
}

// Helper to get all problems (for cross-language solving)
export function getAllProblems(): CodingProblem[] {
  return codingProblems;
}

// Helper to get problem by ID
export function getProblemById(id: string): CodingProblem | undefined {
  return codingProblems.find(p => p.id === id);
}
