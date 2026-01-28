const mongoose = require('mongoose');
const Problem = require('../models/Problem');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const sampleProblems = [
  {
    title: "Two Sum",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
    difficulty: "easy",
    category: "Arrays",
    tags: ["Array", "Hash Table"],
    xpReward: 50,
    functionName: "twoSum",
    timeLimit: 15,
    starterCode: {
      javascript: "/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nvar twoSum = function(nums, target) {\n    \n};",
      python: "class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        ",
      cpp: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        \n    }\n};",
      java: "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        \n    }\n}"
    },
    testCases: [
      { input: "[2,7,11,15], 9", expectedOutput: "[0,1]", isHidden: false },
      { input: "[3,2,4], 6", expectedOutput: "[1,2]", isHidden: false },
      { input: "[3,3], 6", expectedOutput: "[0,1]", isHidden: true }
    ],
    hints: ["Try using a hash map to store numbers you've seen"],
    isDailyChallenge: false
  },
  {
    title: "Reverse Linked List",
    description: "Given the head of a singly linked list, reverse the list, and return the reversed list.",
    difficulty: "easy",
    category: "Linked Lists",
    tags: ["Linked List", "Recursion"],
    xpReward: 60,
    functionName: "reverseList",
    timeLimit: 20,
    starterCode: {
      javascript: "/**\n * Definition for singly-linked list.\n * function ListNode(val, next) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.next = (next===undefined ? null : next)\n * }\n */\n/**\n * @param {ListNode} head\n * @return {ListNode}\n */\nvar reverseList = function(head) {\n    \n};",
      python: "class Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        ",
      cpp: "class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        \n    }\n};",
      java: "class Solution {\n    public ListNode reverseList(ListNode head) {\n        \n    }\n}"
    },
    testCases: [
      { input: "[1,2,3,4,5]", expectedOutput: "[5,4,3,2,1]", isHidden: false },
      { input: "[1,2]", expectedOutput: "[2,1]", isHidden: false }
    ],
    hints: ["Consider using three pointers: prev, current, and next"],
    isDailyChallenge: false
  },
  {
    title: "Valid Parentheses",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
    difficulty: "easy",
    category: "Stack",
    tags: ["String", "Stack"],
    xpReward: 55,
    functionName: "isValid",
    timeLimit: 15,
    starterCode: {
      javascript: "/**\n * @param {string} s\n * @return {boolean}\n */\nvar isValid = function(s) {\n    \n};",
      python: "class Solution:\n    def isValid(self, s: str) -> bool:\n        ",
      cpp: "class Solution {\npublic:\n    bool isValid(string s) {\n        \n    }\n};",
      java: "class Solution {\n    public boolean isValid(String s) {\n        \n    }\n}"
    },
    testCases: [
      { input: "()", expectedOutput: "true", isHidden: false },
      { input: "()[]{}", expectedOutput: "true", isHidden: false },
      { input: "(]", expectedOutput: "false", isHidden: true }
    ],
    hints: ["Use a stack to keep track of opening brackets"],
    isDailyChallenge: true,
    dailyChallengeDate: new Date()
  },
  {
    title: "Binary Search",
    description: "Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.",
    difficulty: "easy",
    category: "Binary Search",
    tags: ["Array", "Binary Search"],
    xpReward: 50,
    functionName: "search",
    timeLimit: 15,
    starterCode: {
      javascript: "/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number}\n */\nvar search = function(nums, target) {\n    \n};",
      python: "class Solution:\n    def search(self, nums: List[int], target: int) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        \n    }\n};",
      java: "class Solution {\n    public int search(int[] nums, int target) {\n        \n    }\n}"
    },
    testCases: [
      { input: "[-1,0,3,5,9,12], 9", expectedOutput: "4", isHidden: false },
      { input: "[-1,0,3,5,9,12], 2", expectedOutput: "-1", isHidden: false }
    ],
    hints: ["Use the divide and conquer approach"],
    isDailyChallenge: false
  },
  {
    title: "Longest Substring Without Repeating Characters",
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    difficulty: "medium",
    category: "Sliding Window",
    tags: ["String", "Hash Table", "Sliding Window"],
    xpReward: 100,
    functionName: "lengthOfLongestSubstring",
    timeLimit: 25,
    starterCode: {
      javascript: "/**\n * @param {string} s\n * @return {number}\n */\nvar lengthOfLongestSubstring = function(s) {\n    \n};",
      python: "class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        \n    }\n};",
      java: "class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        \n    }\n}"
    },
    testCases: [
      { input: "abcabcbb", expectedOutput: "3", isHidden: false },
      { input: "bbbbb", expectedOutput: "1", isHidden: false },
      { input: "pwwkew", expectedOutput: "3", isHidden: true }
    ],
    hints: ["Use a sliding window with a hash set"],
    isDailyChallenge: false
  },
  {
    title: "Merge Intervals",
    description: "Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals.",
    difficulty: "medium",
    category: "Arrays",
    tags: ["Array", "Sorting"],
    xpReward: 110,
    functionName: "merge",
    timeLimit: 30,
    starterCode: {
      javascript: "/**\n * @param {number[][]} intervals\n * @return {number[][]}\n */\nvar merge = function(intervals) {\n    \n};",
      python: "class Solution:\n    def merge(self, intervals: List[List[int]]) -> List[List[int]]:\n        ",
      cpp: "class Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        \n    }\n};",
      java: "class Solution {\n    public int[][] merge(int[][] intervals) {\n        \n    }\n}"
    },
    testCases: [
      { input: "[[1,3],[2,6],[8,10],[15,18]]", expectedOutput: "[[1,6],[8,10],[15,18]]", isHidden: false },
      { input: "[[1,4],[4,5]]", expectedOutput: "[[1,5]]", isHidden: false }
    ],
    hints: ["Sort the intervals first by start time"],
    isDailyChallenge: false
  },
  {
    title: "LRU Cache",
    description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.",
    difficulty: "medium",
    category: "Design",
    tags: ["Hash Table", "Linked List", "Design"],
    xpReward: 120,
    functionName: "LRUCache",
    timeLimit: 35,
    starterCode: {
      javascript: "/**\n * @param {number} capacity\n */\nvar LRUCache = function(capacity) {\n    \n};\n\n/** \n * @param {number} key\n * @return {number}\n */\nLRUCache.prototype.get = function(key) {\n    \n};\n\n/** \n * @param {number} key \n * @param {number} value\n * @return {void}\n */\nLRUCache.prototype.put = function(key, value) {\n    \n};",
      python: "class LRUCache:\n    def __init__(self, capacity: int):\n        \n    def get(self, key: int) -> int:\n        \n    def put(self, key: int, value: int) -> None:\n        ",
      cpp: "class LRUCache {\npublic:\n    LRUCache(int capacity) {\n        \n    }\n    \n    int get(int key) {\n        \n    }\n    \n    void put(int key, int value) {\n        \n    }\n};",
      java: "class LRUCache {\n    public LRUCache(int capacity) {\n        \n    }\n    \n    public int get(int key) {\n        \n    }\n    \n    public void put(int key, int value) {\n        \n    }\n}"
    },
    testCases: [
      { input: "LRUCache(2), put(1,1), put(2,2), get(1), put(3,3), get(2)", expectedOutput: "1, -1", isHidden: false }
    ],
    hints: ["Use a combination of hash map and doubly linked list"],
    isDailyChallenge: false
  },
  {
    title: "Word Ladder",
    description: "Return the length of the shortest transformation sequence from beginWord to endWord.",
    difficulty: "hard",
    category: "Graph",
    tags: ["Hash Table", "String", "BFS"],
    xpReward: 200,
    functionName: "ladderLength",
    timeLimit: 45,
    starterCode: {
      javascript: "/**\n * @param {string} beginWord\n * @param {string} endWord\n * @param {string[]} wordList\n * @return {number}\n */\nvar ladderLength = function(beginWord, endWord, wordList) {\n    \n};",
      python: "class Solution:\n    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {\n        \n    }\n};",
      java: "class Solution {\n    public int ladderLength(String beginWord, String endWord, List<String> wordList) {\n        \n    }\n}"
    },
    testCases: [
      { input: "hit, cog, [hot,dot,dog,lot,log,cog]", expectedOutput: "5", isHidden: false },
      { input: "hit, cog, [hot,dot,dog,lot,log]", expectedOutput: "0", isHidden: false }
    ],
    hints: ["Use BFS to find the shortest path"],
    isDailyChallenge: false
  },
  {
    title: "Median of Two Sorted Arrays",
    description: "Given two sorted arrays nums1 and nums2, return the median of the two sorted arrays.",
    difficulty: "hard",
    category: "Binary Search",
    tags: ["Array", "Binary Search", "Divide and Conquer"],
    xpReward: 250,
    functionName: "findMedianSortedArrays",
    timeLimit: 50,
    starterCode: {
      javascript: "/**\n * @param {number[]} nums1\n * @param {number[]} nums2\n * @return {number}\n */\nvar findMedianSortedArrays = function(nums1, nums2) {\n    \n};",
      python: "class Solution:\n    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:\n        ",
      cpp: "class Solution {\npublic:\n    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n        \n    }\n};",
      java: "class Solution {\n    public double findMedianSortedArrays(int[] nums1, int[] nums2) {\n        \n    }\n}"
    },
    testCases: [
      { input: "[1,3], [2]", expectedOutput: "2.0", isHidden: false },
      { input: "[1,2], [3,4]", expectedOutput: "2.5", isHidden: false }
    ],
    hints: ["Use binary search on the smaller array"],
    isDailyChallenge: false
  },
  {
    title: "Trapping Rain Water",
    description: "Compute how much water it can trap after raining.",
    difficulty: "hard",
    category: "Two Pointers",
    tags: ["Array", "Two Pointers", "Dynamic Programming"],
    xpReward: 220,
    functionName: "trap",
    timeLimit: 40,
    starterCode: {
      javascript: "/**\n * @param {number[]} height\n * @return {number}\n */\nvar trap = function(height) {\n    \n};",
      python: "class Solution:\n    def trap(self, height: List[int]) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int trap(vector<int>& height) {\n        \n    }\n};",
      java: "class Solution {\n    public int trap(int[] height) {\n        \n    }\n}"
    },
    testCases: [
      { input: "[0,1,0,2,1,0,1,3,2,1,2,1]", expectedOutput: "6", isHidden: false },
      { input: "[4,2,0,3,2,5]", expectedOutput: "9", isHidden: false }
    ],
    hints: ["Use two pointers from both ends"],
    isDailyChallenge: false
  }
];

async function seedProblems() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    // Clear existing problems
    await Problem.deleteMany({});
    console.log('Cleared existing problems');
    
    // Insert sample problems
    await Problem.insertMany(sampleProblems);
    console.log(`Inserted ${sampleProblems.length} sample problems`);
    
    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seedProblems();
