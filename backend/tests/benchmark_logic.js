const { performance } = require('perf_hooks');

const PROBLEMS_COUNT = 5000;
const SOLVED_COUNT = 2500;

const problems = Array.from({ length: PROBLEMS_COUNT }, (_, i) => ({
  _id: `problem_${i}`,
  title: `Problem ${i}`
}));

const solvedProblems = Array.from({ length: SOLVED_COUNT }, (_, i) => ({
  problemId: `problem_${i * 2}`, // Solve every second problem
  solvedAt: new Date()
}));

const user = {
  dsaSolved: solvedProblems
};

console.log(`Benchmarking with ${PROBLEMS_COUNT} problems and ${SOLVED_COUNT} solved problems...`);

// Current implementation
const startCurrent = performance.now();
const solvedProblemIds = user.dsaSolved.map(s => s.problemId.toString());
const currentResult = problems.map(problem => ({
  ...problem,
  isSolved: solvedProblemIds.includes(problem._id.toString())
}));
const endCurrent = performance.now();
console.log(`Current implementation (Array.includes): ${(endCurrent - startCurrent).toFixed(4)}ms`);

// Optimized implementation
const startOptimized = performance.now();
const solvedProblemIdsSet = new Set(user.dsaSolved.map(s => s.problemId.toString()));
const optimizedResult = problems.map(problem => ({
  ...problem,
  isSolved: solvedProblemIdsSet.has(problem._id.toString())
}));
const endOptimized = performance.now();
console.log(`Optimized implementation (Set.has): ${(endOptimized - startOptimized).toFixed(4)}ms`);

console.log(`Speedup: ${((endCurrent - startCurrent) / (endOptimized - startOptimized)).toFixed(2)}x`);
