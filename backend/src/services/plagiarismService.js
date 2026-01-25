const levenshtein = require('levenshtein');
const { generateCodeFingerprint } = require('./antiCheatService');
const Submission = require('../models/Submission');
const CheatReport = require('../models/CheatReport');
const logger = require('../config/logger');

class PlagiarismService {
  // Calculate Levenshtein distance between two code strings
  calculateLevenshteinDistance(code1, code2) {
    const lev = new levenshtein(code1, code2);
    return lev.distance;
  }
  
  // Normalize code for comparison
  normalizeCode(code) {
    return code
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove multi-line comments
      .replace(/\/\/.*/g, '') // Remove single-line comments
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim()
      .toLowerCase();
  }
  
  // Calculate similarity percentage
  calculateSimilarity(code1, code2) {
    const normalized1 = this.normalizeCode(code1);
    const normalized2 = this.normalizeCode(code2);
    
    const maxLength = Math.max(normalized1.length, normalized2.length);
    if (maxLength === 0) return 100;
    
    const distance = this.calculateLevenshteinDistance(normalized1, normalized2);
    const similarity = ((maxLength - distance) / maxLength) * 100;
    
    return Math.round(similarity * 100) / 100;
  }
  
  // Check for plagiarism across all users
  async checkCrossUserPlagiarism(userId, problemId, code) {
    try {
      // Get all submissions for this problem (excluding current user)
      const otherSubmissions = await Submission.find({
        problem: problemId,
        user: { $ne: userId },
        status: 'accepted' // Only check against successful submissions
      }).limit(100).lean(); // Limit to recent 100 submissions for performance
      
      const suspiciousMatches = [];
      const currentFingerprint = generateCodeFingerprint(code);
      
      for (const submission of otherSubmissions) {
        // Check fingerprint first (fast)
        const otherFingerprint = generateCodeFingerprint(submission.code);
        
        if (currentFingerprint === otherFingerprint) {
          suspiciousMatches.push({
            submissionId: submission._id,
            userId: submission.user,
            similarityScore: 100,
            method: 'fingerprint'
          });
          continue;
        }
        
        // Calculate Levenshtein similarity
        const similarity = this.calculateSimilarity(code, submission.code);
        
        if (similarity >= 80) { // 80% threshold
          suspiciousMatches.push({
            submissionId: submission._id,
            userId: submission.user,
            similarityScore: similarity,
            method: 'levenshtein'
          });
        }
      }
      
      // If suspicious matches found, create cheat report
      if (suspiciousMatches.length > 0) {
        await this.createCheatReport(userId, problemId, code, suspiciousMatches);
        
        logger.warn(`Plagiarism detected for user ${userId} on problem ${problemId}. ${suspiciousMatches.length} suspicious matches.`);
        
        return {
          isPlagiarized: true,
          matchCount: suspiciousMatches.length,
          highestSimilarity: Math.max(...suspiciousMatches.map(m => m.similarityScore)),
          matches: suspiciousMatches
        };
      }
      
      return {
        isPlagiarized: false,
        matchCount: 0
      };
    } catch (error) {
      logger.error('Plagiarism check error:', error);
      // Don't block submission on plagiarism check failure
      return {
        isPlagiarized: false,
        error: error.message
      };
    }
  }
  
  // Create cheat report
  async createCheatReport(userId, problemId, code, matches) {
    try {
      await CheatReport.create({
        reportedUser: userId,
        problem: problemId,
        submittedCode: code,
        suspiciousMatches: matches.map(m => ({
          matchedSubmission: m.submissionId,
          matchedUser: m.userId,
          similarityScore: m.similarityScore,
          detectionMethod: m.method
        })),
        status: 'pending',
        severity: matches.length > 3 ? 'high' : matches.length > 1 ? 'medium' : 'low'
      });
    } catch (error) {
      logger.error('Failed to create cheat report:', error);
    }
  }
  
  // Get cheat reports for admin review
  async getCheatReports(filters = {}) {
    const { status = 'pending', severity, limit = 50 } = filters;
    
    const query = { status };
    if (severity) query.severity = severity;
    
    const reports = await CheatReport.find(query)
      .populate('reportedUser', 'username email')
      .populate('problem', 'title difficulty')
      .sort({ createdAt: -1 })
      .limit(limit);
    
    return reports;
  }
  
  // Update cheat report status
  async updateCheatReportStatus(reportId, status, reviewNotes) {
    const report = await CheatReport.findById(reportId);
    
    if (!report) {
      throw new Error('Cheat report not found');
    }
    
    report.status = status;
    report.reviewedAt = new Date();
    if (reviewNotes) report.reviewNotes = reviewNotes;
    
    await report.save();
    
    return report;
  }
}

const plagiarismService = new PlagiarismService();

module.exports = plagiarismService;
