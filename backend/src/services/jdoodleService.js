const axios = require('axios');
const logger = require('../config/logger');

// JDoodle Language versions
const LANGUAGE_VERSIONS = {
  javascript: 'nodejs',
  python: 'python3',
  cpp: 'cpp17',
  java: 'jdk'
};

class JDoodleService {
  constructor() {
    this.clientId = process.env.JDOODLE_CLIENT_ID;
    this.clientSecret = process.env.JDOODLE_CLIENT_SECRET;
    this.baseURL = 'https://api.jdoodle.com/v1';
    
    // Debug logging
    console.log('🔧 JDoodle Configuration:', {
      hasClientId: !!this.clientId,
      hasClientSecret: !!this.clientSecret,
      clientIdPreview: this.clientId ? this.clientId.substring(0, 10) + '...' : '❌ MISSING'
    });
    
    if (!this.clientId || !this.clientSecret) {
      console.log('⚠️ JDoodle credentials missing - code execution will fail');
    } else {
      console.log('✅ JDoodle configured successfully');
    }
  }

  /**
   * Execute code with input
   * @param {string} language - Language (javascript, python, cpp, java)
   * @param {string} code - Source code
   * @param {string} input - Standard input
   * @returns {Promise<Object>} Execution result
   */
  async executeCode(language, code, input = '') {
    try {
      const versionIndex = LANGUAGE_VERSIONS[language];
      if (!versionIndex) {
        throw new Error(`Unsupported language: ${language}`);
      }

      // Wrap code to call the function with stdin input
      const wrappedCode = this.wrapCode(language, code);

      const response = await axios.post(`${this.baseURL}/execute`, {
        clientId: this.clientId,
        clientSecret: this.clientSecret,
        script: wrappedCode,
        stdin: input,
        language: language === 'javascript' ? 'nodejs' : language,
        versionIndex: versionIndex === 'nodejs' ? '4' : 
                      versionIndex === 'python3' ? '4' :
                      versionIndex === 'cpp17' ? '5' :
                      versionIndex === 'jdk' ? '4' : '0'
      });

      return this.parseResult(response.data);
    } catch (error) {
      logger.error('JDoodle execution error:', error.response?.data || error.message);
      throw new Error(`Code execution failed: ${error.response?.data?.error || error.message}`);
    }
  }

  /**
   * Wrap user code to call function with stdin
   * @param {string} language - Language
   * @param {string} code - User's code
   * @returns {string} Wrapped code
   */
  wrapCode(language, code) {
    if (language === 'javascript') {
      // Extract function name from code - handles traditional, var/let/const = function, and arrow functions
      const functionMatch = code.match(/(?:function\s+([a-zA-Z0-9_$]+))|(?:(?:const|let|var)\s+([a-zA-Z0-9_$]+)\s*=\s*(?:function|\([^)]*\)\s*=>|\([a-zA-Z0-9_$]*\)\s*=>))/);
      const functionName = functionMatch ? (functionMatch[1] || functionMatch[2]) : 'solution';
      
      return `${code}
 
 // Read input and call function
 const input = require('fs').readFileSync(0, 'utf-8').trim();
 // Attempt to parse input if it looks like JSON/Array, otherwise use as string
 let parsedInput;
 try {
   parsedInput = JSON.parse(input);
 } catch (e) {
   parsedInput = input;
 }
 const result = ${functionName}(parsedInput);
 console.log(typeof result === 'object' ? JSON.stringify(result) : result);`;
    } else if (language === 'python') {
      // Extract function name
      const functionMatch = code.match(/def\s+([a-zA-Z0-9_$]+)/);
      const functionName = functionMatch ? functionMatch[1] : 'solution';
      
      return `${code}

# Read input and call function
import sys, json
input_data = sys.stdin.read().strip()
try:
    parsed_input = json.loads(input_data)
except:
    parsed_input = input_data

result = ${functionName}(parsed_input)
if isinstance(result, (dict, list)):
    print(json.dumps(result))
else:
    print(result)`;
    }
    
    // For C++ and Java, return as-is (they handle main() themselves)
    return code;
  }

  /**
   * Parse JDoodle result
   * @param {Object} result - JDoodle response
   * @returns {Object} Parsed result
   */
  parseResult(result) {
    const { output, statusCode, memory, cpuTime } = result;
    
    // JDoodle status codes:
    // 200 = success
    // 400 = compilation error
    // 401 = runtime error
    
    let status = 'runtime_error';
    let stdout = '';
    let stderr = '';
    let compileOutput = '';
    
    if (statusCode === 200) {
      status = 'accepted';
      stdout = output || '';
    } else if (statusCode === 400) {
      status = 'compilation_error';
      compileOutput = output || '';
    } else {
      status = 'runtime_error';
      stderr = output || '';
    }

    return {
      status,
      statusDescription: statusCode === 200 ? 'Accepted' : 
                        statusCode === 400 ? 'Compilation Error' : 'Runtime Error',
      stdout: stdout.trim(),
      stderr: stderr.trim(),
      compileOutput: compileOutput.trim(),
      message: '',
      time: parseFloat(cpuTime) || 0, // seconds
      memory: parseInt(memory) || 0, // KB
      exitCode: statusCode
    };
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
}

module.exports = new JDoodleService();
