const axios = require('axios');
const logger = require('../config/logger');

// Judge0 Language IDs
const LANGUAGE_IDS = {
  python: 71,      // Python 3.8.1
  javascript: 63,  // JavaScript (Node.js 12.14.0)
  cpp: 54,         // C++ (GCC 9.2.0)
  java: 62         // Java (OpenJDK 13.0.1)
};

class Judge0Service {
  constructor() {
    this.baseURL = process.env.JUDGE0_URL || 'https://judge0-ce.p.rapidapi.com';
    this.apiKey = process.env.JUDGE0_API_KEY;
    this.apiHost = process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';
    
    // Debug logging
    console.log('🔧 Judge0 Configuration:', {
      baseURL: this.baseURL,
      hasApiKey: !!this.apiKey,
      apiKeyPreview: this.apiKey ? this.apiKey.substring(0, 15) + '...' : '❌ MISSING',
      apiHost: this.apiHost
    });
    
    // Build headers - only add RapidAPI headers if API key is provided
    const headers = {
      'content-type': 'application/json'
    };
    
    if (this.apiKey) {
      headers['X-RapidAPI-Key'] = this.apiKey;
      headers['X-RapidAPI-Host'] = this.apiHost;
      console.log('✅ RapidAPI headers added');
    } else {
      console.log('⚠️ No API key found - requests will fail');
    }
    
    this.client = axios.create({
      baseURL: this.baseURL,
      headers
    });
  }

  /**
   * Execute code with input
   * @param {string} language - Language (python, javascript, cpp, java)
   * @param {string} code - Source code
   * @param {string} input - Standard input
   * @returns {Promise<Object>} Execution result
   */
  async executeCode(language, code, input = '') {
    try {
      const languageId = LANGUAGE_IDS[language];
      if (!languageId) {
        throw new Error(`Unsupported language: ${language}`);
      }

      // Submit code for execution
      const submissionResponse = await this.client.post('/submissions', {
        language_id: languageId,
        source_code: Buffer.from(code).toString('base64'),
        stdin: Buffer.from(input).toString('base64'),
        cpu_time_limit: 10, // 10 seconds max
        memory_limit: 256000, // 256 MB
        wall_time_limit: 15 // 15 seconds wall time
      }, {
        params: {
          base64_encoded: true,
          wait: false
        }
      });

      const token = submissionResponse.data.token;

      // Poll for result
      const result = await this.pollSubmission(token);
      
      return this.parseResult(result);
    } catch (error) {
      logger.error('Judge0 execution error:', error);
      throw new Error(`Code execution failed: ${error.message}`);
    }
  }

  /**
   * Poll submission until complete
   * @param {string} token - Submission token
   * @returns {Promise<Object>} Submission result
   */
  async pollSubmission(token, maxAttempts = 10) {
    for (let i = 0; i < maxAttempts; i++) {
      await this.sleep(1000); // Wait 1 second between polls

      const response = await this.client.get(`/submissions/${token}`, {
        params: {
          base64_encoded: true,
          fields: '*'
        }
      });

      const submission = response.data;

      // Status IDs: 1-2 = In Queue/Processing, 3+ = Done
      if (submission.status.id > 2) {
        return submission;
      }
    }

    throw new Error('Execution timeout: submission took too long');
  }

  /**
   * Parse Judge0 result
   * @param {Object} submission - Judge0 submission object
   * @returns {Object} Parsed result
   */
  parseResult(submission) {
    const status = submission.status;
    const stdout = submission.stdout ? Buffer.from(submission.stdout, 'base64').toString('utf-8') : '';
    const stderr = submission.stderr ? Buffer.from(submission.stderr, 'base64').toString('utf-8') : '';
    const compileOutput = submission.compile_output ? Buffer.from(submission.compile_output, 'base64').toString('utf-8') : '';
    const message = submission.message ? Buffer.from(submission.message, 'base64').toString('utf-8') : '';

    return {
      status: this.mapStatus(status.id),
      statusDescription: status.description,
      stdout: stdout.trim(),
      stderr: stderr.trim(),
      compileOutput: compileOutput.trim(),
      message: message.trim(),
      time: parseFloat(submission.time) || 0, // seconds
      memory: parseInt(submission.memory) || 0, // KB
      exitCode: submission.exit_code
    };
  }

  /**
   * Map Judge0 status ID to our status
   * @param {number} statusId - Judge0 status ID
   * @returns {string} Status
   */
  mapStatus(statusId) {
    const statusMap = {
      3: 'accepted',           // Accepted
      4: 'wrong_answer',       // Wrong Answer
      5: 'time_limit_exceeded', // Time Limit Exceeded
      6: 'compilation_error',  // Compilation Error
      7: 'runtime_error',      // Runtime Error (SIGSEGV)
      8: 'runtime_error',      // Runtime Error (SIGXFSZ)
      9: 'runtime_error',      // Runtime Error (SIGFPE)
      10: 'runtime_error',     // Runtime Error (SIGABRT)
      11: 'runtime_error',     // Runtime Error (NZEC)
      12: 'runtime_error',     // Runtime Error (Other)
      13: 'runtime_error',     // Internal Error
      14: 'runtime_error'      // Exec Format Error
    };

    return statusMap[statusId] || 'runtime_error';
  }

  /**
   * Run code against test cases
   * @param {string} language - Language
   * @param {string} code - Source code
   * @param {Array} testCases - Array of {input, expectedOutput}
   * @returns {Promise<Object>} Test results
   */
  async runTestCases(language, code, testCases) {
    const results = [];
    let passedCount = 0;
    let totalTime = 0;
    let totalMemory = 0;

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      
      try {
        const result = await this.executeCode(language, code, testCase.input);
        
        const passed = result.status === 'accepted' && 
                      result.stdout.trim() === testCase.expectedOutput.trim();
        
        if (passed) passedCount++;

        totalTime += result.time * 1000; // Convert to ms
        totalMemory += result.memory;

        results.push({
          testCase: i + 1,
          passed,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: result.stdout,
          error: result.stderr || result.compileOutput || result.message,
          executionTime: result.time * 1000, // ms
          memory: result.memory * 1024, // Convert KB to bytes
          status: result.status
        });

        // Stop on first failure for submit (optional optimization)
        // if (!passed && stopOnFailure) break;
      } catch (error) {
        results.push({
          testCase: i + 1,
          passed: false,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: '',
          error: error.message,
          executionTime: 0,
          memory: 0,
          status: 'runtime_error'
        });
      }
    }

    const allPassed = passedCount === testCases.length;
    const status = allPassed ? 'accepted' : 
                   results.some(r => r.status === 'compilation_error') ? 'compilation_error' :
                   results.some(r => r.status === 'time_limit_exceeded') ? 'time_limit_exceeded' :
                   results.some(r => r.status === 'runtime_error') ? 'runtime_error' :
                   'wrong_answer';

    return {
      status,
      testResults: results,
      totalTests: testCases.length,
      passedTests: passedCount,
      executionTime: totalTime,
      memory: totalMemory
    };
  }

  /**
   * Sleep utility
   * @param {number} ms - Milliseconds to sleep
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new Judge0Service();
