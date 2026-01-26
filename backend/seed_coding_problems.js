const mongoose = require('mongoose');
const Problem = require('./src/models/Problem');
const config = require('./src/config/env');

const codingProblems = [
  // JavaScript Problems
  {
    title: 'Two Sum',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    difficulty: 'easy',
    category: 'Arrays',
    language: 'javascript',
    functionName: 'twoSum',
    xpReward: 50,
    timeLimit: 30,
    starterCode: `function twoSum(nums, target) {
    // Your code here
    return [];
}`,
    testCases: [
      { input: '[2,7,11,15], 9', expectedOutput: '[0,1]' },
      { input: '[3,2,4], 6', expectedOutput: '[1,2]' },
      { input: '[3,3], 6', expectedOutput: '[0,1]' }
    ],
    hints: ['Use a hash map to store numbers you\'ve seen', 'For each number, check if target - num exists in the map'],
    tags: ['hash-table', 'array']
  },
  {
    title: 'Reverse String',
    description: 'Write a function that reverses a string. The input string is given as an array of characters.',
    difficulty: 'easy',
    category: 'Strings',
    language: 'javascript',
    functionName: 'reverseString',
    xpReward: 40,
    timeLimit: 20,
    starterCode: `function reverseString(s) {
    // Your code here
}`,
    testCases: [
      { input: '["h","e","l","l","o"]', expectedOutput: '["o","l","l","e","h"]' },
      { input: '["H","a","n","n","a","h"]', expectedOutput: '["h","a","n","n","a","H"]' }
    ],
    tags: ['two-pointers', 'string']
  },
  {
    title: 'Valid Palindrome',
    description: 'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.',
    difficulty: 'easy',
    category: 'Strings',
    language: 'javascript',
    functionName: 'isPalindrome',
    xpReward: 50,
    timeLimit: 25,
    starterCode: `function isPalindrome(s) {
    // Your code here
    return false;
}`,
    testCases: [
      { input: '"A man, a plan, a canal: Panama"', expectedOutput: 'true' },
      { input: '"race a car"', expectedOutput: 'false' }
    ],
    tags: ['two-pointers', 'string']
  },
  {
    title: 'Maximum Subarray',
    description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.',
    difficulty: 'medium',
    category: 'Dynamic Programming',
    language: 'javascript',
    functionName: 'maxSubArray',
    xpReward: 100,
    timeLimit: 40,
    starterCode: `function maxSubArray(nums) {
    // Your code here (Kadane's Algorithm)
    return 0;
}`,
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6' },
      { input: '[1]', expectedOutput: '1' },
      { input: '[5,4,-1,7,8]', expectedOutput: '23' }
    ],
    tags: ['array', 'dynamic-programming']
  },
  {
    title: 'First Unique Character in a String',
    description: 'Given a string s, find the first non-repeating character in it and return its index. If it does not exist, return -1.',
    difficulty: 'easy',
    category: 'Strings',
    language: 'javascript',
    functionName: 'firstUniqChar',
    xpReward: 40,
    timeLimit: 20,
    starterCode: `function firstUniqChar(s) {
    // Your code here
    return -1;
}`,
    testCases: [
      { input: '"leetcode"', expectedOutput: '0' },
      { input: '"loveleetcode"', expectedOutput: '2' },
      { input: '"aabb"', expectedOutput: '-1' }
    ],
    tags: ['hash-table', 'string']
  },
  {
    title: 'Move Zeroes',
    description: 'Given an integer array nums, move all 0\'s to the end of it while maintaining the relative order of the non-zero elements.',
    difficulty: 'easy',
    category: 'Arrays',
    language: 'javascript',
    functionName: 'moveZeroes',
    xpReward: 40,
    timeLimit: 20,
    starterCode: `function moveZeroes(nums) {
    // Your code here
}`,
    testCases: [
      { input: '[0,1,0,3,12]', expectedOutput: '[1,3,12,0,0]' },
      { input: '[0]', expectedOutput: '[0]' }
    ],
    tags: ['array', 'two-pointers']
  },
  {
    title: 'Fizz Buzz',
    description: 'Given an integer n, return a string array answer (1-indexed) where: answer[i] is "FizzBuzz" if i is divisible by 3 and 5, "Fizz" if i is divisible by 3, "Buzz" if i is divisible by 5, or the number i itself.',
    difficulty: 'easy',
    category: 'Math',
    language: 'javascript',
    functionName: 'fizzBuzz',
    xpReward: 30,
    timeLimit: 15,
    starterCode: `function fizzBuzz(n) {
    // Your code here
    return [];
}`,
    testCases: [
      { input: '3', expectedOutput: '["1","2","Fizz"]' },
      { input: '5', expectedOutput: '["1","2","Fizz","4","Buzz"]' },
      { input: '15', expectedOutput: '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]' }
    ],
    tags: ['math', 'string', 'simulation']
  },

  // Python Problems
  {
    title: 'Fibonacci Number',
    description: 'The Fibonacci numbers form a sequence where each number is the sum of the two preceding ones. Calculate the nth Fibonacci number.',
    difficulty: 'easy',
    category: 'Math',
    language: 'python',
    functionName: 'fib',
    xpReward: 50,
    timeLimit: 25,
    starterCode: `def fib(n):
    # Your code here
    pass`,
    testCases: [
      { input: '2', expectedOutput: '1' },
      { input: '3', expectedOutput: '2' },
      { input: '4', expectedOutput: '3' }
    ],
    tags: ['math', 'dynamic-programming']
  },
  {
    title: 'Merge Two Sorted Lists',
    description: 'You are given the heads of two sorted linked lists. Merge the two lists into one sorted list.',
    difficulty: 'easy',
    category: 'Linked Lists',
    language: 'python',
    functionName: 'mergeTwoLists',
    xpReward: 60,
    timeLimit: 30,
    starterCode: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def mergeTwoLists(list1, list2):
    # Your code here
    pass`,
    testCases: [
      { input: '[1,2,4], [1,3,4]', expectedOutput: '[1,1,2,3,4,4]' },
      { input: '[], []', expectedOutput: '[]' }
    ],
    tags: ['linked-list', 'recursion']
  },
  {
    title: 'Longest Common Subsequence',
    description: 'Given two strings, return the length of their longest common subsequence.',
    difficulty: 'medium',
    category: 'Dynamic Programming',
    language: 'python',
    functionName: 'longestCommonSubsequence',
    xpReward: 120,
    timeLimit: 45,
    starterCode: `def longestCommonSubsequence(text1, text2):
    # Your code here (DP approach)
    pass`,
    testCases: [
      { input: '"abcde", "ace"', expectedOutput: '3' },
      { input: '"abc", "abc"', expectedOutput: '3' },
      { input: '"abc", "def"', expectedOutput: '0' }
    ],
    tags: ['string', 'dynamic-programming']
  },
  {
    title: 'Reverse Linked List',
    description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
    difficulty: 'easy',
    category: 'Linked Lists',
    language: 'python',
    functionName: 'reverseList',
    xpReward: 60,
    timeLimit: 30,
    starterCode: `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next

class Solution:
    def reverseList(self, head):
        # Your code here
        pass`,
    testCases: [
      { input: '[1,2,3,4,5]', expectedOutput: '[5,4,3,2,1]' },
      { input: '[1,2]', expectedOutput: '[2,1]' }
    ],
    tags: ['linked-list', 'recursion']
  },
  {
    title: 'Group Anagrams',
    description: 'Given an array of strings strs, group the anagrams together. You can return the answer in any order.',
    difficulty: 'medium',
    category: 'Hash Table',
    language: 'python',
    functionName: 'groupAnagrams',
    xpReward: 100,
    timeLimit: 35,
    starterCode: `def groupAnagrams(strs):
    # Your code here
    pass`,
    testCases: [
      { input: '["eat","tea","tan","ate","nat","bat"]', expectedOutput: '[["bat"],["nat","tan"],["ate","eat","tea"]]' },
      { input: '[""]', expectedOutput: '[[""]]' },
      { input: '["a"]', expectedOutput: '[["a"]]' }
    ],
    tags: ['array', 'hash-table', 'string']
  },
  {
    title: 'Climbing Stairs',
    description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
    difficulty: 'easy',
    category: 'Dynamic Programming',
    language: 'python',
    functionName: 'climbStairs',
    xpReward: 50,
    timeLimit: 20,
    starterCode: `def climbStairs(n):
    # Your code here
    pass`,
    testCases: [
      { input: '2', expectedOutput: '2' },
      { input: '3', expectedOutput: '3' }
    ],
    tags: ['math', 'dynamic-programming', 'memoization']
  },
  {
    title: 'Valid Anagram (Python)',
    description: 'Given two strings s and t, return true if t is an anagram of s, and false otherwise.',
    difficulty: 'easy',
    category: 'Hash Table',
    language: 'python',
    functionName: 'isAnagram',
    xpReward: 40,
    timeLimit: 15,
    starterCode: `def isAnagram(s, t):
    # Your code here
    pass`,
    testCases: [
      { input: '"anagram", "nagaram"', expectedOutput: 'True' },
      { input: '"rat", "car"', expectedOutput: 'False' }
    ],
    tags: ['hash-table', 'string', 'sorting']
  },

  // C++ Problems
  {
    title: 'Binary Search',
    description: 'Given a sorted array of integers and a target value, return the index if the target is found. If not, return -1.',
    difficulty: 'easy',
    category: 'Binary Search',
    language: 'cpp',
    functionName: 'search',
    xpReward: 50,
    timeLimit: 25,
    starterCode: `int search(vector<int>& nums, int target) {
    // Your code here
    return -1;
}`,
    testCases: [
      { input: '[-1,0,3,5,9,12], 9', expectedOutput: '4' },
      { input: '[-1,0,3,5,9,12], 2', expectedOutput: '-1' }
    ],
    tags: ['array', 'binary-search']
  },
  {
    title: 'Valid Parentheses',
    description: 'Given a string containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.',
    difficulty: 'easy',
    category: 'Stack',
    language: 'cpp',
    functionName: 'isValid',
    xpReward: 50,
    timeLimit: 30,
    starterCode: `bool isValid(string s) {
    // Your code here (use stack)
    return false;
}`,
    testCases: [
      { input: '"()"', expectedOutput: 'true' },
      { input: '"()[]{}"', expectedOutput: 'true' },
      { input: '"(]"', expectedOutput: 'false' }
    ],
    tags: ['string', 'stack']
  },
  {
    title: 'Merge Intervals',
    description: 'Given an array of intervals, merge all overlapping intervals.',
    difficulty: 'medium',
    category: 'Arrays',
    language: 'cpp',
    functionName: 'merge',
    xpReward: 100,
    timeLimit: 40,
    starterCode: `vector<vector<int>> merge(vector<vector<int>>& intervals) {
    // Your code here
    return {};
}`,
    testCases: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', expectedOutput: '[[1,6],[8,10],[15,18]]' },
      { input: '[[1,4],[4,5]]', expectedOutput: '[[1,5]]' }
    ],
    tags: ['array', 'sorting']
  },
  {
    title: 'Container With Most Water',
    description: 'You are given an integer array height of length n. Find two lines that together with the x-axis form a container, such that the container contains the most water.',
    difficulty: 'medium',
    category: 'Two Pointers',
    language: 'cpp',
    functionName: 'maxArea',
    xpReward: 100,
    timeLimit: 35,
    starterCode: `int maxArea(vector<int>& height) {
    // Your code here
    return 0;
}`,
    testCases: [
      { input: '[1,8,6,2,5,4,8,3,7]', expectedOutput: '49' },
      { input: '[1,1]', expectedOutput: '1' }
    ],
    tags: ['array', 'two-pointers', 'greedy']
  },
  {
    title: '3Sum',
    description: 'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.',
    difficulty: 'medium',
    category: 'Two Pointers',
    language: 'cpp',
    functionName: 'threeSum',
    xpReward: 120,
    timeLimit: 45,
    starterCode: `vector<vector<int>> threeSum(vector<int>& nums) {
    // Your code here
    return {};
}`,
    testCases: [
      { input: '[-1,0,1,2,-1,-4]', expectedOutput: '[[-1,-1,2],[-1,0,1]]' },
      { input: '[0,1,1]', expectedOutput: '[]' },
      { input: '[0,0,0]', expectedOutput: '[[0,0,0]]' }
    ],
    tags: ['array', 'two-pointers', 'sorting']
  },
  {
    title: 'Trapping Rain Water',
    description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    difficulty: 'hard',
    category: 'Two Pointers',
    language: 'cpp',
    functionName: 'trap',
    xpReward: 200,
    timeLimit: 60,
    starterCode: `int trap(vector<int>& height) {
    // Your code here
    return 0;
}`,
    testCases: [
      { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', expectedOutput: '6' },
      { input: '[4,2,0,3,2,5]', expectedOutput: '9' }
    ],
    tags: ['array', 'two-pointers', 'dynamic-programming', 'stack']
  },

  // Java Problems
  {
    title: 'Contains Duplicate',
    description: 'Given an integer array nums, return true if any value appears at least twice in the array.',
    difficulty: 'easy',
    category: 'Arrays',
    language: 'java',
    functionName: 'containsDuplicate',
    xpReward: 40,
    timeLimit: 20,
    starterCode: `public boolean containsDuplicate(int[] nums) {
    // Your code here
    return false;
}`,
    testCases: [
      { input: '[1,2,3,1]', expectedOutput: 'true' },
      { input: '[1,2,3,4]', expectedOutput: 'false' }
    ],
    tags: ['array', 'hash-table']
  },
  {
    title: 'Single Number',
    description: 'Given a non-empty array of integers, every element appears twice except for one. Find that single one.',
    difficulty: 'easy',
    category: 'Bit Manipulation',
    language: 'java',
    functionName: 'singleNumber',
    xpReward: 50,
    timeLimit: 25,
    starterCode: `public int singleNumber(int[] nums) {
    // Your code here (XOR trick)
    return 0;
}`,
    testCases: [
      { input: '[2,2,1]', expectedOutput: '1' },
      { input: '[4,1,2,1,2]', expectedOutput: '4' }
    ],
    tags: ['array', 'bit-manipulation']
  },
  {
    title: 'Binary Tree Level Order Traversal',
    description: 'Given the root of a binary tree, return the level order traversal of its nodes\' values.',
    difficulty: 'medium',
    category: 'Trees',
    language: 'java',
    functionName: 'levelOrder',
    xpReward: 100,
    timeLimit: 40,
    starterCode: `public List<List<Integer>> levelOrder(TreeNode root) {
    // Your code here (BFS)
    return new ArrayList<>();
}`,
    testCases: [
      { input: '[3,9,20,null,null,15,7]', expectedOutput: '[[3],[9,20],[15,7]]' },
      { input: '[1]', expectedOutput: '[[1]]' }
    ],
    tags: ['tree', 'breadth-first-search']
  },
  {
    title: 'Number of Islands',
    description: 'Given an m x n 2D binary grid grid which represents a map of \'1\'s (land) and \'0\'s (water), return the number of islands.',
    difficulty: 'medium',
    category: 'Graphs',
    language: 'java',
    functionName: 'numIslands',
    xpReward: 120,
    timeLimit: 45,
    starterCode: `public int numIslands(char[][] grid) {
    // Your code here
    return 0;
}`,
    testCases: [
      { input: '[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', expectedOutput: '1' },
      { input: '[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', expectedOutput: '3' }
    ],
    tags: ['array', 'depth-first-search', 'breadth-first-search', 'union-find', 'matrix']
  },
  {
    title: 'Product of Array Except Self',
    description: 'Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].',
    difficulty: 'medium',
    category: 'Arrays',
    language: 'java',
    functionName: 'productExceptSelf',
    xpReward: 100,
    timeLimit: 35,
    starterCode: `public int[] productExceptSelf(int[] nums) {
    // Your code here
    return new int[nums.length];
}`,
    testCases: [
      { input: '[1,2,3,4]', expectedOutput: '[24,12,8,6]' },
      { input: '[-1,1,0,-3,3]', expectedOutput: '[0,0,9,0,0]' }
    ],
    tags: ['array', 'prefix-sum']
  },
  {
    title: 'Valid Anagram (JavaScript)',
    description: 'Given two strings s and t, return true if t is an anagram of s, and false otherwise.',
    difficulty: 'easy',
    category: 'Hash Table',
    language: 'javascript',
    functionName: 'isAnagram',
    xpReward: 40,
    timeLimit: 15,
    starterCode: `function isAnagram(s, t) {
    // Your code here
    return false;
}`,
    testCases: [
      { input: '"anagram", "nagaram"', expectedOutput: 'true' },
      { input: '"rat", "car"', expectedOutput: 'false' }
    ],
    tags: ['hash-table', 'string', 'sorting']
  },
  {
    title: 'Best Time to Buy and Sell Stock',
    description: 'Find the maximum profit you can achieve from buy and sell stock.',
    difficulty: 'easy',
    category: 'Arrays',
    language: 'javascript',
    functionName: 'maxProfit',
    xpReward: 50,
    timeLimit: 25,
    starterCode: `function maxProfit(prices) {
    // Your code here
    return 0;
}`,
    testCases: [
      { input: '[7,1,5,3,6,4]', expectedOutput: '5' },
      { input: '[7,6,4,3,1]', expectedOutput: '0' }
    ],
    tags: ['array', 'dynamic-programming']
  },
  {
    title: 'Word Search',
    description: 'Given an m x n grid of characters board and a string word, return true if word exists in the grid.',
    difficulty: 'medium',
    category: 'Backtracking',
    language: 'python',
    functionName: 'exist',
    xpReward: 120,
    timeLimit: 45,
    starterCode: `def exist(board, word):
    # Your code here
    pass`,
    testCases: [
      { input: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "ABCCED"', expectedOutput: 'True' },
      { input: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "SEE"', expectedOutput: 'True' }
    ],
    tags: ['array', 'backtracking', 'matrix']
  },
  {
    title: 'Search in Rotated Sorted Array',
    description: 'Given the array nums after the possible rotation and an integer target, return the index of target if it is in nums, or -1 if it is not in nums.',
    difficulty: 'medium',
    category: 'Binary Search',
    language: 'cpp',
    functionName: 'search',
    xpReward: 100,
    timeLimit: 30,
    starterCode: `int search(vector<int>& nums, int target) {
    // Your code here
    return -1;
}`,
    testCases: [
      { input: '[4,5,6,7,0,1,2], 0', expectedOutput: '4' },
      { input: '[4,5,6,7,0,1,2], 3', expectedOutput: '-1' }
    ],
    tags: ['array', 'binary-search']
  },
  {
    title: 'Kth Largest Element in an Array',
    description: 'Given an integer array nums and an integer k, return the kth largest element in the array.',
    difficulty: 'medium',
    category: 'Heap',
    language: 'java',
    functionName: 'findKthLargest',
    xpReward: 100,
    timeLimit: 30,
    starterCode: `public int findKthLargest(int[] nums, int k) {
    // Your code here
    return 0;
}`,
    testCases: [
      { input: '[3,2,1,5,6,4], 2', expectedOutput: '5' },
      { input: '[3,2,3,1,2,4,5,5,6], 4', expectedOutput: '4' }
    ],
    tags: ['array', 'divide-and-conquer', 'sorting', 'heap', 'quickselect']
  }
];

async function seedCodingProblems() {
  try {
    await mongoose.connect(config.mongoose.url);
    console.log('Connected to MongoDB');

    // Delete existing coding problems (keep DSA problems)
    await Problem.deleteMany({ language: { $ne: 'dsa' } });
    console.log('Cleared existing coding problems');

    // Insert new problems
    const inserted = await Problem.insertMany(codingProblems);
    console.log(`Inserted ${inserted.length} coding problems`);

    // Show count by language
    const counts = await Problem.aggregate([
      { $match: { language: { $ne: 'dsa' } } },
      { $group: { _id: '$language', count: { $sum: 1 } } }
    ]);
    console.log('\nProblems by language:');
    counts.forEach(c => console.log(`  ${c._id}: ${c.count}`));

    process.exit(0);
  } catch (error) {
    console.error('Error seeding problems:', error);
    process.exit(1);
  }
}

seedCodingProblems();
