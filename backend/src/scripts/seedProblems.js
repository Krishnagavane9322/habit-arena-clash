const mongoose = require('mongoose');
const Problem = require('../models/Problem');
require('dotenv').config();

const sampleProblems = [
  {
    title: "Two Sum",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
    difficulty: "easy",
    category: "Arrays",
    tags: ["Array", "Hash Table"],
    xpReward: 50,
    functionName: "twoSum",
    timeLimit: 15,
    starterCode: `function twoSum(nums, target) {\n  // Your code here\n}`,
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
    starterCode: `function reverseList(head) {\n  // Your code here\n}`,
    testCases: [
      { input: "[1,2,3,4,5]", expectedOutput: "[5,4,3,2,1]", isHidden: false },
      { input: "[1,2]", expectedOutput: "[2,1]", isHidden: false }
    ],
    hints: ["Consider using three pointers: prev, current, and next"],
    isDailyChallenge: false
  },
  {
    title: "Valid Parentheses",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets. Open brackets must be closed in the correct order.",
    difficulty: "easy",
    category: "Stack",
    tags: ["String", "Stack"],
    xpReward: 55,
    functionName: "isValid",
    timeLimit: 15,
    starterCode: `function isValid(s) {\n  // Your code here\n}`,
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
    starterCode: `function search(nums, target) {\n  // Your code here\n}`,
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
    starterCode: `function lengthOfLongestSubstring(s) {\n  // Your code here\n}`,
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
    description: "Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.",
    difficulty: "medium",
    category: "Arrays",
    tags: ["Array", "Sorting"],
    xpReward: 110,
    functionName: "merge",
    timeLimit: 30,
    starterCode: `function merge(intervals) {\n  // Your code here\n}`,
    testCases: [
      { input: "[[1,3],[2,6],[8,10],[15,18]]", expectedOutput: "[[1,6],[8,10],[15,18]]", isHidden: false },
      { input: "[[1,4],[4,5]]", expectedOutput: "[[1,5]]", isHidden: false }
    ],
    hints: ["Sort the intervals first by start time"],
    isDailyChallenge: false
  },
  {
    title: "LRU Cache",
    description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Implement the LRUCache class with get and put methods.",
    difficulty: "medium",
    category: "Design",
    tags: ["Hash Table", "Linked List", "Design"],
    xpReward: 120,
    functionName: "LRUCache",
    timeLimit: 35,
    starterCode: `class LRUCache {\n  constructor(capacity) {\n    // Your code here\n  }\n  \n  get(key) {\n    // Your code here\n  }\n  \n  put(key, value) {\n    // Your code here\n  }\n}`,
    testCases: [
      { input: "LRUCache(2), put(1,1), put(2,2), get(1), put(3,3), get(2)", expectedOutput: "1, -1", isHidden: false }
    ],
    hints: ["Use a combination of hash map and doubly linked list"],
    isDailyChallenge: false
  },
  {
    title: "Word Ladder",
    description: "A transformation sequence from word beginWord to word endWord using a dictionary wordList is a sequence of words beginWord -> s1 -> s2 -> ... -> sk such that every adjacent pair of words differs by a single letter. Return the length of the shortest transformation sequence from beginWord to endWord, or 0 if no such sequence exists.",
    difficulty: "hard",
    category: "Graph",
    tags: ["Hash Table", "String", "BFS"],
    xpReward: 200,
    functionName: "ladderLength",
    timeLimit: 45,
    starterCode: `function ladderLength(beginWord, endWord, wordList) {\n  // Your code here\n}`,
    testCases: [
      { input: "hit, cog, [hot,dot,dog,lot,log,cog]", expectedOutput: "5", isHidden: false },
      { input: "hit, cog, [hot,dot,dog,lot,log]", expectedOutput: "0", isHidden: false }
    ],
    hints: ["Use BFS to find the shortest path"],
    isDailyChallenge: false
  },
  {
    title: "Median of Two Sorted Arrays",
    description: "Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays. The overall run time complexity should be O(log (m+n)).",
    difficulty: "hard",
    category: "Binary Search",
    tags: ["Array", "Binary Search", "Divide and Conquer"],
    xpReward: 250,
    functionName: "findMedianSortedArrays",
    timeLimit: 50,
    starterCode: `function findMedianSortedArrays(nums1, nums2) {\n  // Your code here\n}`,
    testCases: [
      { input: "[1,3], [2]", expectedOutput: "2.0", isHidden: false },
      { input: "[1,2], [3,4]", expectedOutput: "2.5", isHidden: false }
    ],
    hints: ["Use binary search on the smaller array"],
    isDailyChallenge: false
  },
  {
    title: "Trapping Rain Water",
    description: "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
    difficulty: "hard",
    category: "Two Pointers",
    tags: ["Array", "Two Pointers", "Dynamic Programming"],
    xpReward: 220,
    functionName: "trap",
    timeLimit: 40,
    starterCode: `function trap(height) {\n  // Your code here\n}`,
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
