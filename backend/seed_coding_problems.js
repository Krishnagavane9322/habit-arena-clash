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
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    inputFormat: 'An array of integers `nums` and an integer `target`.',
    outputFormat: 'Indices of the two numbers such that they add up to `target`.',
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
        explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].'
      }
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
    constraints: [
      '1 <= s.length <= 10^5',
      's[i] is a printable ascii character.'
    ],
    inputFormat: 'An array of characters `s`.',
    outputFormat: 'Return the same array, but reversed (in-place modification is often expected, but for our judge, return the array).',
    examples: [
      {
        input: 's = ["h","e","l","l","o"]',
        output: '["o","l","l","e","h"]',
        explanation: 'The characters are reversed in order.'
      }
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
    constraints: [
      '1 <= s.length <= 2 * 10^5',
      's consists only of printable ASCII characters.'
    ],
    inputFormat: 'A string `s`.',
    outputFormat: '`true` if `s` is a palindrome, `false` otherwise.',
    examples: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        output: 'true',
        explanation: '"amanaplanacanalpanama" is a palindrome.'
      }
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
    constraints: [
      '1 <= nums.length <= 10^5',
      '-10^4 <= nums[i] <= 10^4'
    ],
    inputFormat: 'An integer array `nums`.',
    outputFormat: 'The sum of the largest subarray.',
    examples: [
      {
        input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]',
        output: '6',
        explanation: '[4,-1,2,1] has the largest sum = 6.'
      }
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
    constraints: [
      '1 <= s.length <= 10^5',
      's consists of only lowercase English letters.'
    ],
    inputFormat: 'A string `s`.',
    outputFormat: 'The index of the first unique character, or -1 if none.',
    examples: [
      {
        input: 's = "leetcode"',
        output: '0',
        explanation: 'The character "l" is the first unique character.'
      }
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
    constraints: [
      '1 <= nums.length <= 10^4',
      '-2^31 <= nums[i] <= 2^31 - 1'
    ],
    inputFormat: 'An integer array `nums`.',
    outputFormat: 'The array with zeroes moved to the end.',
    examples: [
      {
        input: 'nums = [0,1,0,3,12]',
        output: '[1,3,12,0,0]',
        explanation: 'All zeroes are moved to the end while preserving relative order.'
      }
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
    constraints: [
      '1 <= n <= 10^4'
    ],
    inputFormat: 'An integer `n`.',
    outputFormat: 'A string array `answer`.',
    examples: [
      {
        input: 'n = 3',
        output: '["1","2","Fizz"]',
        explanation: '3 is divisible by 3, so output "Fizz".'
      }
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
    constraints: [
      '0 <= n <= 30'
    ],
    inputFormat: 'An integer `n`.',
    outputFormat: 'The nth Fibonacci number.',
    examples: [
      {
        input: 'n = 2',
        output: '1',
        explanation: 'F(2) = F(1) + F(0) = 1 + 0 = 1.'
      }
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
    constraints: [
      'The number of nodes in both lists is in the range [0, 50].',
      '-100 <= Node.val <= 100',
      'Both list1 and list2 are sorted in non-decreasing order.'
    ],
    inputFormat: 'Heads of two sorted linked lists `list1` and `list2`.',
    outputFormat: 'Head of the merged sorted linked list.',
    examples: [
      {
        input: 'list1 = [1,2,4], list2 = [1,3,4]',
        output: '[1,1,2,3,4,4]',
        explanation: 'The merged list is [1, 1, 2, 3, 4, 4].'
      }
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
    constraints: [
      '1 <= text1.length, text2.length <= 1000',
      'text1 and text2 consist of only lowercase English characters.'
    ],
    inputFormat: 'Two strings `text1` and `text2`.',
    outputFormat: 'The length of their longest common subsequence.',
    examples: [
      {
        input: 'text1 = "abcde", text2 = "ace"',
        output: '3',
        explanation: 'The longest common subsequence is "ace" and its length is 3.'
      }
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
    constraints: [
      'The number of nodes in the list is the range [0, 5000].',
      '-5000 <= Node.val <= 5000'
    ],
    inputFormat: 'Head of a singly linked list.',
    outputFormat: 'Head of the reversed linked list.',
    examples: [
      {
        input: 'head = [1,2,3,4,5]',
        output: '[5,4,3,2,1]',
        explanation: 'All nodes are reversed.'
      }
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
    constraints: [
      '1 <= strs.length <= 10^4',
      '0 <= strs[i].length <= 100',
      'strs[i] consists of lowercase English letters.'
    ],
    inputFormat: 'An array of strings `strs`.',
    outputFormat: 'A list of lists containing grouped anagrams.',
    examples: [
      {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        output: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
        explanation: 'Anagrams are grouped together.'
      }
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
    constraints: [
      '1 <= n <= 45'
    ],
    inputFormat: 'An integer `n`.',
    outputFormat: 'Number of distinct ways to climb to the top.',
    examples: [
      {
        input: 'n = 2',
        output: '2',
        explanation: '1. 1 step + 1 step, 2. 2 steps.'
      }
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
    constraints: [
      '1 <= nums.length <= 10^4',
      '-10^4 < nums[i], target < 10^4',
      'All the integers in nums are unique.',
      'nums is sorted in ascending order.'
    ],
    inputFormat: 'A sorted integer array `nums` and a `target` value.',
    outputFormat: 'The index of `target` if found, or -1.',
    examples: [
      {
        input: 'nums = [-1,0,3,5,9,12], target = 9',
        output: '4',
        explanation: '9 exists in nums and its index is 4.'
      }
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
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only \'()[]{}\'.'
    ],
    inputFormat: 'A string `s` containing just characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\'.',
    outputFormat: '`true` if valid, `false` otherwise.',
    examples: [
      {
        input: 's = "()"',
        output: 'true',
        explanation: 'The brackets are correctly closed.'
      }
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
    constraints: [
      '1 <= intervals.length <= 10^4',
      'intervals[i].length == 2',
      '0 <= start_i <= end_i <= 10^4'
    ],
    inputFormat: 'An array of intervals `intervals`.',
    outputFormat: 'An array of merged intervals.',
    examples: [
      {
        input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]',
        output: '[[1,6],[8,10],[15,18]]',
        explanation: 'Intervals [1,3] and [2,6] overlap, merged into [1,6].'
      }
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
    constraints: [
      'n == height.length',
      '2 <= n <= 10^5',
      '0 <= height[i] <= 10^4'
    ],
    inputFormat: 'An integer array `height`.',
    outputFormat: 'Max amount of water a container can store.',
    examples: [
      {
        input: 'height = [1,8,6,2,5,4,8,3,7]',
        output: '49',
        explanation: 'Vertical lines at indices 1 and 8 (heights 8 and 7) form a container with width 7 and height 7. Area = 49.'
      }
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
    constraints: [
      '3 <= nums.length <= 3000',
      '-10^5 <= nums[i] <= 10^5'
    ],
    inputFormat: 'An integer array `nums`.',
    outputFormat: 'All the triplets `[nums[i], nums[j], nums[k]]` such that their sum is 0.',
    examples: [
      {
        input: 'nums = [-1,0,1,2,-1,-4]',
        output: '[[-1,-1,2],[-1,0,1]]',
        explanation: 'The distinct triplets are [-1, 0, 1] and [-1, -1, 2].'
      }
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
    constraints: [
      'n == height.length',
      '1 <= n <= 2 * 10^4',
      '0 <= height[i] <= 10^5'
    ],
    inputFormat: 'An integer array `height`.',
    outputFormat: 'The total amount of water trapped.',
    examples: [
      {
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        output: '6',
        explanation: 'Water is trapped between the elevation bars.'
      }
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
    constraints: [
      '1 <= nums.length <= 10^5',
      '-10^9 <= nums[i] <= 10^9'
    ],
    inputFormat: 'An integer array `nums`.',
    outputFormat: '`true` if any value appears at least twice.',
    examples: [
      {
        input: 'nums = [1,2,3,1]',
        output: 'true',
        explanation: '1 appears twice.'
      }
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
    constraints: [
      '1 <= nums.length <= 3 * 10^4',
      '-3 * 10^4 <= nums[i] <= 3 * 10^4',
      'Each element in the array appears twice except for one element which appears only once.'
    ],
    inputFormat: 'A non-empty array of integers `nums`.',
    outputFormat: 'The single number that appeared once.',
    examples: [
      {
        input: 'nums = [2,2,1]',
        output: '1',
        explanation: '2 appears twice, 1 appears once.'
      }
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
    constraints: [
      'The number of nodes in the tree is in the range [0, 2000].',
      '-1000 <= Node.val <= 1000'
    ],
    inputFormat: 'The root of a binary tree.',
    outputFormat: 'The level order traversal of its nodes\' values.',
    examples: [
      {
        input: 'root = [3,9,20,null,null,15,7]',
        output: '[[3],[9,20],[15,7]]',
        explanation: 'Each level is returned as a separate list.'
      }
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
    constraints: [
      'm == grid.length',
      'n == grid[i].length',
      '1 <= m, n <= 300',
      'grid[i][j] is \'0\' or \'1\'.'
    ],
    inputFormat: 'An m x n 2D binary grid `grid`.',
    outputFormat: 'The number of islands.',
    examples: [
      {
        input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]',
        output: '1',
        explanation: 'The entire grid has only one island.'
      }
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
    constraints: [
      '2 <= nums.length <= 10^5',
      '-30 <= nums[i] <= 30',
      'The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer.'
    ],
    inputFormat: 'An integer array `nums`.',
    outputFormat: 'An array `answer` such that answer[i] is the product of all elements except nums[i].',
    examples: [
      {
        input: 'nums = [1,2,3,4]',
        output: '[24,12,8,6]',
        explanation: 'answer[0] = 2*3*4 = 24.'
      }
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
    constraints: [
      '1 <= prices.length <= 10^5',
      '0 <= prices[i] <= 10^4'
    ],
    inputFormat: 'An integer array `prices` where `prices[i]` is the price of a given stock on the ith day.',
    outputFormat: 'Max profit from buying/selling stock.',
    examples: [
      {
        input: 'prices = [7,1,5,3,6,4]',
        output: '5',
        explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5.'
      }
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
    constraints: [
      'm == board.length',
      'n = board[i].length',
      '1 <= m, n <= 6',
      '1 <= word.length <= 15'
    ],
    inputFormat: 'An m x n grid of characters `board` and a string `word`.',
    outputFormat: '`true` if `word` exists in the grid, `false` otherwise.',
    examples: [
      {
        input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"',
        output: 'true',
        explanation: 'The word "ABCCED" is present in the grid.'
      }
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
    constraints: [
      '1 <= nums.length <= 5000',
      '-10^4 <= nums[i] <= 10^4',
      'All values of nums are unique.'
    ],
    inputFormat: 'A rotated sorted array `nums` and a `target` value.',
    outputFormat: 'The index of `target`, or -1.',
    examples: [
      {
        input: 'nums = [4,5,6,7,0,1,2], target = 0',
        output: '4',
        explanation: '0 is at index 4.'
      }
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

    // Insert new problems one by one to find the culprit
    let count = 0;
    for (const problem of codingProblems) {
      // Append language to title to ensure uniqueness against DSA problems
      const langSuffix = problem.language.charAt(0).toUpperCase() + problem.language.slice(1);
      problem.title = `${problem.title} (${langSuffix})`;
      
      try {
        await Problem.create(problem);
        count++;
      } catch (err) {
        console.error(`FAILED to insert problem: "${problem.title}"`);
        console.error(err.message);
        if (err.errors) {
          Object.keys(err.errors).forEach(key => {
            console.error(`  - ${key}: ${err.errors[key].message}`);
          });
        }
        process.exit(1);
      }
    }
    console.log(`Successfully inserted ${count} coding problems`);

    // Show count by language
    const counts = await Problem.aggregate([
      { $match: { language: { $ne: 'dsa' } } },
      { $group: { _id: '$language', count: { $sum: 1 } } }
    ]);
    console.log('\nProblems by language:');
    counts.forEach(c => console.log(`  ${c._id}: ${c.count}`));

    process.exit(0);
  } catch (error) {
    if (error.name === 'ValidationError') {
      console.error('Validation Error Details:');
      Object.keys(error.errors).forEach(key => {
        console.error(`  ${key}: ${error.errors[key].message}`);
      });
    } else {
      console.error('Error seeding problems:', error);
    }
    process.exit(1);
  }
}

seedCodingProblems();
