// Simple seed script for coding problems
const mongoose = require('mongoose');

// MongoDB connection string
const MONGODB_URI = 'mongodb+srv://krishnagavane26_db_user:krishna123@cluster0.ysihpee.mongodb.net/?appName=Cluster0';

const problemSchema = new mongoose.Schema({
  title: String,
  description: String,
  difficulty: String,
  category: String,
  language: String,
  xpReward: Number,
  timeLimit: Number,
  starterCode: String,
  testCases: Array,
  hints: Array,
  tags: Array,
  solvedBy: { type: Array, default: [] },
  submissions: { type: Number, default: 0 },
  successRate: { type: Number, default: 0 }
}, { timestamps: true });

const Problem = mongoose.model('Problem', problemSchema);

const codingProblems = [
  // JavaScript - 4 problems
  {
    title: 'Two Sum',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    difficulty: 'easy',
    category: 'Arrays',
    language: 'javascript',
    xpReward: 50,
    timeLimit: 30,
    starterCode: 'function twoSum(nums, target) {\n    // Your code here\n    return [];\n}',
    testCases: [
      { input: '[2,7,11,15], 9', expectedOutput: '[0,1]' },
      { input: '[3,2,4], 6', expectedOutput: '[1,2]' }
    ],
    hints: ['Use a hash map'],
    tags: ['hash-table', 'array']
  },
  {
    title: 'Reverse String',
    description: 'Write a function that reverses a string.',
    difficulty: 'easy',
    category: 'Strings',
    language: 'javascript',
    xpReward: 40,
    timeLimit: 20,
    starterCode: 'function reverseString(s) {\n    // Your code here\n}',
    testCases: [
      { input: '["h","e","l","l","o"]', expectedOutput: '["o","l","l","e","h"]' }
    ],
    tags: ['two-pointers', 'string']
  },
  {
    title: 'Maximum Subarray',
    description: 'Find the subarray with the largest sum.',
    difficulty: 'medium',
    category: 'Dynamic Programming',
    language: 'javascript',
    xpReward: 100,
    timeLimit: 40,
    starterCode: 'function maxSubArray(nums) {\n    // Kadane\'s Algorithm\n    return 0;\n}',
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6' }
    ],
    tags: ['array', 'dynamic-programming']
  },
  {
    title: 'Valid Palindrome',
    description: 'Check if a string is a palindrome.',
    difficulty: 'easy',
    category: 'Strings',
    language: 'javascript',
    xpReward: 50,
    timeLimit: 25,
    starterCode: 'function isPalindrome(s) {\n    return false;\n}',
    testCases: [
      { input: '"A man, a plan, a canal: Panama"', expectedOutput: 'true' }
    ],
    tags: ['two-pointers', 'string']
  },

  // Python - 3 problems
  {
    title: 'Fibonacci Number',
    description: 'Calculate the nth Fibonacci number.',
    difficulty: 'easy',
    category: 'Math',
    language: 'python',
    xpReward: 50,
    timeLimit: 25,
    starterCode: 'def fib(n):\n    # Your code here\n    pass',
    testCases: [
      { input: '2', expectedOutput: '1' },
      { input: '3', expectedOutput: '2' }
    ],
    tags: ['math', 'dynamic-programming']
  },
  {
    title: 'Merge Two Sorted Lists',
    description: 'Merge two sorted linked lists.',
    difficulty: 'easy',
    category: 'Linked Lists',
    language: 'python',
    xpReward: 60,
    timeLimit: 30,
    starterCode: 'def mergeTwoLists(list1, list2):\n    # Your code here\n    pass',
    testCases: [
      { input: '[1,2,4], [1,3,4]', expectedOutput: '[1,1,2,3,4,4]' }
    ],
    tags: ['linked-list', 'recursion']
  },
  {
    title: 'Longest Common Subsequence',
    description: 'Find the length of longest common subsequence.',
    difficulty: 'medium',
    category: 'Dynamic Programming',
    language: 'python',
    xpReward: 120,
    timeLimit: 45,
    starterCode: 'def longestCommonSubsequence(text1, text2):\n    # DP approach\n    pass',
    testCases: [
      { input: '"abcde", "ace"', expectedOutput: '3' }
    ],
    tags: ['string', 'dynamic-programming']
  },

  // C++ - 3 problems
  {
    title: 'Binary Search',
    description: 'Search for a target value in a sorted array.',
    difficulty: 'easy',
    category: 'Binary Search',
    language: 'cpp',
    xpReward: 50,
    timeLimit: 25,
    starterCode: 'int search(vector<int>& nums, int target) {\n    // Your code here\n    return -1;\n}',
    testCases: [
      { input: '[-1,0,3,5,9,12], 9', expectedOutput: '4' }
    ],
    tags: ['array', 'binary-search']
  },
  {
    title: 'Valid Parentheses',
    description: 'Check if parentheses are valid.',
    difficulty: 'easy',
    category: 'Stack',
    language: 'cpp',
    xpReward: 50,
    timeLimit: 30,
    starterCode: 'bool isValid(string s) {\n    // Use stack\n    return false;\n}',
    testCases: [
      { input: '"()"', expectedOutput: 'true' },
      { input: '"(]"', expectedOutput: 'false' }
    ],
    tags: ['string', 'stack']
  },
  {
    title: 'Merge Intervals',
    description: 'Merge overlapping intervals.',
    difficulty: 'medium',
    category: 'Arrays',
    language: 'cpp',
    xpReward: 100,
    timeLimit: 40,
    starterCode: 'vector<vector<int>> merge(vector<vector<int>>& intervals) {\n    return {};\n}',
    testCases: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', expectedOutput: '[[1,6],[8,10],[15,18]]' }
    ],
    tags: ['array', 'sorting']
  },

  // Java - 3 problems
  {
    title: 'Contains Duplicate',
    description: 'Check if array contains duplicates.',
    difficulty: 'easy',
    category: 'Arrays',
    language: 'java',
    xpReward: 40,
    timeLimit: 20,
    starterCode: 'public boolean containsDuplicate(int[] nums) {\n    return false;\n}',
    testCases: [
      { input: '[1,2,3,1]', expectedOutput: 'true' }
    ],
    tags: ['array', 'hash-table']
  },
  {
    title: 'Single Number',
    description: 'Find the number that appears once.',
    difficulty: 'easy',
    category: 'Bit Manipulation',
    language: 'java',
    xpReward: 50,
    timeLimit: 25,
    starterCode: 'public int singleNumber(int[] nums) {\n    // XOR trick\n    return 0;\n}',
    testCases: [
      { input: '[2,2,1]', expectedOutput: '1' }
    ],
    tags: ['array', 'bit-manipulation']
  },
  {
    title: 'Binary Tree Level Order',
    description: 'Level order traversal of binary tree.',
    difficulty: 'medium',
    category: 'Trees',
    language: 'java',
    xpReward: 100,
    timeLimit: 40,
    starterCode: 'public List<List<Integer>> levelOrder(TreeNode root) {\n    // BFS\n    return new ArrayList<>();\n}',
    testCases: [
      { input: '[3,9,20,null,null,15,7]', expectedOutput: '[[3],[9,20],[15,7]]' }
    ],
    tags: ['tree', 'breadth-first-search']
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    // Delete existing coding problems
    const deleted = await Problem.deleteMany({ language: { $in: ['javascript', 'python', 'cpp', 'java'] } });
    console.log(`✓ Deleted ${deleted.deletedCount} existing coding problems`);

    // Insert new problems
    const inserted = await Problem.insertMany(codingProblems);
    console.log(`✓ Inserted ${inserted.length} new coding problems`);

    // Show counts
    const counts = await Problem.aggregate([
      { $match: { language: { $in: ['javascript', 'python', 'cpp', 'java'] } } },
      { $group: { _id: '$language', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    console.log('\n📊 Problems by language:');
    counts.forEach(c => console.log(`   ${c._id}: ${c.count} problems`));
    
    console.log('\n✅ Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

seed();
