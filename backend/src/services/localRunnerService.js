const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const logger = require('../config/logger');

class LocalRunnerService {
  constructor() {
    this.tempDir = path.join(os.tmpdir(), 'habit-battle-arena-exec');
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  async executeCode(language, code, input = '', functionName = null) {
    // Reuse the wrapCode logic from JDoodleService to maintain compatibility
    const JDoodleService = require('./jdoodleService');
    const wrappedCode = JDoodleService.wrapCode(language, code, functionName);
    
    const fileId = Math.random().toString(36).substring(7);
    let fileName = '';
    let command = '';
    let args = [];

    if (language === 'javascript') {
      fileName = `script_${fileId}.js`;
      command = 'node';
      args = [path.join(this.tempDir, fileName)];
    } else if (language === 'python') {
      fileName = `script_${fileId}.py`;
      command = 'python';
      args = [path.join(this.tempDir, fileName)];
    } else {
      throw new Error(`Local execution not supported for ${language}`);
    }

    const filePath = path.join(this.tempDir, fileName);
    fs.writeFileSync(filePath, wrappedCode);

    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      const process = spawn(command, args, { timeout: 3000 });
      
      let stdout = '';
      let stderr = '';

      if (input) {
        process.stdin.write(input);
        process.stdin.end();
      }

      process.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      process.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      process.on('close', (code) => {
        const endTime = Date.now();
        const duration = (endTime - startTime) / 1000;

        // Clean up
        try { fs.unlinkSync(filePath); } catch (e) {}

        resolve({
          status: code === 0 ? 'accepted' : 'runtime_error',
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          compileOutput: '',
          message: code !== 0 ? stderr : '',
          time: duration,
          memory: 0, // Memory tracking is harder locally
          exitCode: code
        });
      });

      process.on('error', (err) => {
        try { fs.unlinkSync(filePath); } catch (e) {}
        reject(err);
      });

      // Kill if it takes too long
      setTimeout(() => {
        process.kill();
        reject(new Error('Time Limit Exceeded'));
      }, 5000);
    });
  }

  async runTestCases(language, code, testCases, functionName = null) {
    const results = [];
    let passedCount = 0;
    let totalTime = 0;

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      const expected = (testCase.expectedOutput || testCase.expected || '').toString().trim();
      
      try {
        const result = await this.executeCode(language, code, testCase.input, functionName);
        const actual = (result.stdout || '').toString().trim();
        const passed = result.status === 'accepted' && this.compareOutputs(actual, expected);
        
        if (passed) passedCount++;
        totalTime += result.time * 1000;

        results.push({
          testCase: i + 1,
          passed,
          input: testCase.input,
          expectedOutput: expected,
          actualOutput: actual,
          error: result.stderr || result.message,
          executionTime: result.time * 1000,
          memory: 0,
          status: result.status
        });
      } catch (error) {
        results.push({
          testCase: i + 1,
          passed: false,
          input: testCase.input,
          expectedOutput: expected,
          actualOutput: '',
          error: error.message,
          executionTime: 0,
          memory: 0,
          status: 'runtime_error'
        });
      }
    }

    const allPassed = passedCount === testCases.length;
    return {
      status: allPassed ? 'accepted' : 'wrong_answer',
      testResults: results,
      totalTests: testCases.length,
      passedTests: passedCount,
      executionTime: totalTime,
      memory: 0
    };
  }
  /**
   * Compare actual and expected outputs semantically
   */
  compareOutputs(actual, expected) {
    actual = actual.trim();
    expected = expected.trim();

    if (actual === expected) return true;

    // Helper to normalize strings
    const normalize = (s) => {
      if (!s) return '';
      return s.replace(/\s+/g, '')
              .replace(/\"/g, "'")
              .replace(/\bTrue\b/g, 'true')
              .replace(/\bFalse\b/g, 'false')
              .replace(/\bNone\b/g, 'null');
    };

    if (normalize(actual) === normalize(expected)) return true;

    // Try JSON comparison
    try {
      const actualObj = JSON.parse(actual.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null'));
      const expectedObj = JSON.parse(expected.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null'));
      return JSON.stringify(actualObj) === JSON.stringify(expectedObj);
    } catch (e) {}

    return false;
  }
}

module.exports = new LocalRunnerService();
