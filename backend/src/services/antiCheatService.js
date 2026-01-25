const crypto = require('crypto');

/**
 * Generate a simple hash fingerprint of code
 * @param {string} code - Source code
 * @returns {string} Hash fingerprint
 */
function generateCodeFingerprint(code) {
  // Normalize code: remove whitespace, comments, etc.
  const normalized = code
    .replace(/\/\*[\s\S]*?\*\//g, '') // Remove multi-line comments
    .replace(/\/\/.*/g, '') // Remove single-line comments
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim()
    .toLowerCase();
  
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

/**
 * Check if code is suspiciously similar to previous submissions
 * @param {string} code - Current code
 * @param {Array} previousSubmissions - Previous submission objects with code field
 * @returns {Object} { isSuspicious, similarityScore, matchedSubmission }
 */
function checkCodeSimilarity(code, previousSubmissions) {
  const currentFingerprint = generateCodeFingerprint(code);
  
  for (const submission of previousSubmissions) {
    const prevFingerprint = generateCodeFingerprint(submission.code);
    
    // Exact match
    if (currentFingerprint === prevFingerprint) {
      return {
        isSuspicious: true,
        similarityScore: 100,
        matchedSubmission: submission
      };
    }
    
    // Calculate similarity (simple Jaccard similarity on tokens)
    const similarity = calculateJaccardSimilarity(code, submission.code);
    
    if (similarity > 0.9) { // 90% similar
      return {
        isSuspicious: true,
        similarityScore: similarity * 100,
        matchedSubmission: submission
      };
    }
  }
  
  return {
    isSuspicious: false,
    similarityScore: 0,
    matchedSubmission: null
  };
}

/**
 * Calculate Jaccard similarity between two code strings
 * @param {string} code1 
 * @param {string} code2 
 * @returns {number} Similarity score (0-1)
 */
function calculateJaccardSimilarity(code1, code2) {
  const tokens1 = new Set(tokenize(code1));
  const tokens2 = new Set(tokenize(code2));
  
  const intersection = new Set([...tokens1].filter(x => tokens2.has(x)));
  const union = new Set([...tokens1, ...tokens2]);
  
  return intersection.size / union.size;
}

/**
 * Tokenize code into meaningful tokens
 * @param {string} code 
 * @returns {Array} Tokens
 */
function tokenize(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*/g, '')
    .replace(/[{}();,]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 2)
    .map(token => token.toLowerCase());
}

/**
 * Analyze submission patterns for suspicious behavior
 * @param {Array} submissions - User's recent submissions
 * @returns {Object} Analysis result
 */
function analyzeSubmissionPattern(submissions) {
  if (submissions.length < 2) {
    return { suspicious: false };
  }
  
  // Check for rapid submissions (< 30 seconds apart)
  const rapidSubmissions = [];
  for (let i = 1; i < submissions.length; i++) {
    const timeDiff = (new Date(submissions[i-1].createdAt) - new Date(submissions[i].createdAt)) / 1000;
    if (Math.abs(timeDiff) < 30) {
      rapidSubmissions.push({ submission1: submissions[i-1], submission2: submissions[i], timeDiff });
    }
  }
  
  // Check for identical submissions
  const identicalSubmissions = [];
  for (let i = 0; i < submissions.length; i++) {
    for (let j = i + 1; j < submissions.length; j++) {
      if (generateCodeFingerprint(submissions[i].code) === generateCodeFingerprint(submissions[j].code)) {
        identicalSubmissions.push({ submission1: submissions[i], submission2: submissions[j] });
      }
    }
  }
  
  return {
    suspicious: rapidSubmissions.length > 3 || identicalSubmissions.length > 2,
    rapidSubmissions: rapidSubmissions.length,
    identicalSubmissions: identicalSubmissions.length,
    details: {
      rapidSubmissions,
      identicalSubmissions
    }
  };
}

module.exports = {
  generateCodeFingerprint,
  checkCodeSimilarity,
  analyzeSubmissionPattern
};
