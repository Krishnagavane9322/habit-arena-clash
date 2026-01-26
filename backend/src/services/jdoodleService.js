const axios = require('axios');
const logger = require('../config/logger');

// JDoodle Language versions
const LANGUAGE_VERSIONS = {
  javascript: 'nodejs',
  python: 'python3',
  cpp: 'cpp',
  java: 'java',
  csharp: 'csharp',
  ruby: 'ruby',
  go: 'go',
  php: 'php',
  swift: 'swift',
  rust: 'rust'
};

const VERSION_INDICES = {
  nodejs: '5', // Node.js 20.10.0
  python3: '4', // Python 3.12.1
  cpp: '6', // GCC 13.2.1
  java: '5', // JDK 21.0.1
  csharp: '1', // .NET 8
  ruby: '4', // Ruby 3.3.0
  go: '4', // Go 1.22.0
  php: '4', // PHP 8.3.0
  swift: '3', // Swift 5.9
  rust: '4' // Rust 1.74.0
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
   * @param {string} functionName - (Optional) Name of the target function
   * @returns {Promise<Object>} Execution result
   */
  async executeCode(language, code, input = '', functionName = null) {
    try {
      const versionKey = LANGUAGE_VERSIONS[language];
      const versionIndex = VERSION_INDICES[versionKey];

      if (!versionIndex) {
        throw new Error(`Unsupported language: ${language}`);
      }

      // Wrap code to call the function with stdin input
      const wrappedCode = this.wrapCode(language, code, functionName);

      const response = await axios.post(`${this.baseURL}/execute`, {
        clientId: this.clientId,
        clientSecret: this.clientSecret,
        script: wrappedCode,
        stdin: input,
        language: versionKey, // Use the correct JDoodle language ID (python3, nodejs, etc.)
        versionIndex: versionIndex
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
   * @param {string} targetFunctionName - (Optional) Target function name
   * @returns {string} Wrapped code
   */
  wrapCode(language, code, targetFunctionName = null) {
    if (language === 'javascript') {
      let functionName = targetFunctionName;
      if (!functionName) {
        const functionMatch = code.match(/(?:function\s+([a-zA-Z0-9_$]+))|(?:(?:const|let|var)\s+([a-zA-Z0-9_$]+)\s*=\s*(?:function|\([^)]*\)\s*=>|\([a-zA-Z0-9_$]*\)\s*=>))/);
        functionName = functionMatch ? (functionMatch[1] || functionMatch[2]) : 'solution';
      }
      
      return `const fs = require('fs');

class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function arrayToLinkedList(arr) {
  if (!arr || !arr.length) return null;
  const head = new ListNode(arr[0]);
  let curr = head;
  for (let i = 1; i < arr.length; i++) {
    curr.next = new ListNode(arr[i]);
    curr = curr.next;
  }
  return head;
}

function linkedListToArray(head) {
  const res = [];
  while (head) {
    res.push(head.val);
    head = head.next;
  }
  return res;
}

${code}

async function main() {
  try {
    const inputData = fs.readFileSync(0, 'utf-8').trim();
    if (!inputData) return;
    
    let args = [];
    try {
      // Try to parse as a JSON array of arguments (e.g., "[1,2,3], 2")
      args = JSON.parse("[" + inputData + "]");
      if (!Array.isArray(args)) throw new Error();
    } catch (e) {
      // Fallback: Try to parse as a single JSON value, otherwise treat as raw string
      let singleArg;
      try {
        singleArg = JSON.parse(inputData);
      } catch (e2) {
        singleArg = inputData;
      }
      args = [singleArg];
    }
    
    let targetFunc;
    if (typeof ${functionName} === 'function') {
      targetFunc = ${functionName};
    } else if (typeof Solution !== 'undefined' && typeof Solution.${functionName} === 'function') {
      targetFunc = Solution.${functionName};
    } else if (typeof Solution !== 'undefined') {
      const sol = new Solution();
      if (typeof sol.${functionName} === 'function') {
        targetFunc = sol.${functionName}.bind(sol);
      }
    }
    
    if (!targetFunc) {
      process.stderr.write("Function '${functionName}' not found.");
      process.exit(1);
    }
    
    // Smart input conversion for Linked Lists (handles both single and multiple args)
    const listKeywords = ['list', 'head', 'node'];
    const isListName = listKeywords.some(k => '${functionName}'.toLowerCase().includes(k));
    
    args = args.map((arg, idx) => {
      if (Array.isArray(arg) && arg.length > 0 && typeof arg[0] !== 'object') {
        // If it's a single arg and name suggests list, or if it's the 1st/2nd arg in a known list problem
        if (isListName) {
          return arrayToLinkedList(arg);
        }
      }
      return arg;
    });
    
    const result = await targetFunc(...args);
    
    // Smart output conversion
    let finalResult = result;
    if (result instanceof ListNode) {
      finalResult = linkedListToArray(result);
    }
    
    process.stdout.write(typeof finalResult === 'object' ? JSON.stringify(finalResult) : String(finalResult));
  } catch (err) {
    process.stderr.write(err.stack || err.message);
    process.exit(1);
  }
}

main();`;
    } else if (language === 'python') {
      let functionName = targetFunctionName;
      if (!functionName) {
        // Find Solution class methods, ignore __init__
        const solutionMethods = code.match(/class\s+Solution:[\s\S]*?def\s+([a-zA-Z0-9_$]+)/g);
        if (solutionMethods) {
          // Extract name from the first match that isn't __init__
          const methodMatch = solutionMethods.map(m => m.match(/def\s+([a-zA-Z0-9_$]+)/)[1])
                                              .find(name => name !== '__init__');
          if (methodMatch) functionName = methodMatch;
        }

        if (!functionName) {
          // Fallback to any function that isn't __init__
          const anyMatch = code.match(/def\s+(?!__init__)([a-zA-Z0-9_$]+)/);
          functionName = anyMatch ? anyMatch[1] : 'solution';
        }
      }
      
      return `import sys, json

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def arrayToLinkedList(arr):
    if not arr: return None
    head = ListNode(arr[0])
    curr = head
    for i in range(1, len(arr)):
        curr.next = ListNode(arr[i])
        curr = curr.next
    return head

def linkedListToArray(head):
    res = []
    while head:
        res.append(head.val)
        head = head.next
    return res

${code}

def main():
    try:
        input_data = sys.stdin.read().strip()
        if not input_data: return
        
        args = []
        try:
            # Try to parse as a JSON array of arguments
            args = json.loads("[" + input_data + "]")
            if not isinstance(args, list): raise Exception()
        except:
            # Fallback: Try to parse as a single JSON value, otherwise treat as raw string
            try:
                single_arg = json.loads(input_data)
            except:
                single_arg = input_data
            args = [single_arg]
            
        sol_instance = None
        # Correct check for Solution class
        if 'Solution' in globals() or 'Solution' in locals():
            SolutionClass = globals().get('Solution') or locals().get('Solution')
            if isinstance(SolutionClass, type):
                sol_instance = SolutionClass()
            
        target_func = None
        if sol_instance and hasattr(sol_instance, '${functionName}'):
            target_func = getattr(sol_instance, '${functionName}')
        elif '${functionName}' in globals():
            target_func = globals()['${functionName}']
            
        if not target_func:
            raise Exception("Function '${functionName}' not found.")
            
        # Smart input conversion for Linked Lists
        list_keywords = ['list', 'head', 'node']
        is_list_name = any(k in '${functionName}'.lower() for k in list_keywords)
        
        final_args = []
        for arg in args:
            if isinstance(arg, list) and not any(isinstance(x, (list, dict)) for x in arg):
                if is_list_name:
                    final_args.append(arrayToLinkedList(arg))
                    continue
            final_args.append(arg)
        
        result = target_func(*final_args)
        
        # Smart output conversion
        if isinstance(result, ListNode):
            result = linkedListToArray(result)
            
        if isinstance(result, (dict, list)):
            print(json.dumps(result), end='')
        else:
            print(result, end='')
            
    except Exception as e:
        # Re-raise the exception to let the raw stack trace through to JDoodle
        raise e

if __name__ == "__main__":
    main()`;
    } else if (language === 'csharp') {
      if (code.includes('static void Main')) return code;

      const functionMatch = code.match(/(?:public|private|protected)?\s+(?:static\s+)?[a-zA-Z0-9_$<>\[\]]+\s+([a-zA-Z0-9_$]+)\s*\(/);
      const functionName = functionMatch ? functionMatch[1] : 'Solution';

      return `using System;
using System.Collections.Generic;

${code}

public class Program {
    public static void Main() {
        try {
            string input = Console.ReadLine();
            Solution sol = new Solution();
            Console.Write(sol.${functionName}(input));
        } catch (Exception) {}
    }
}`;
    } else if (language === 'ruby') {
      const functionMatch = code.match(/def\s+([a-zA-Z0-9_$]+)/);
      const functionName = functionMatch ? functionMatch[1] : 'solution';
      return `${code}
require 'json'
begin
  input_data = STDIN.read.strip
  parsed_input = input_data.empty? ? nil : JSON.parse(input_data)
rescue
  parsed_input = input_data
end
print ${functionName}(parsed_input)`;

    } else if (language === 'go') {
      // Go is harder because it needs a package and main. 
      // We assume the user provides the function and we wrap it in a main.
      if (code.includes('func main')) return code;
      const functionMatch = code.match(/func\s+([a-zA-Z0-9_$]+)/);
      const functionName = functionMatch ? functionMatch[1] : 'solution';
      return `package main
import (
    "fmt"
    "os"
    "io"
)
${code}
func main() {
    input, _ := io.ReadAll(os.Stdin)
    fmt.Print(${functionName}(string(input)))
}`;

    } else if (language === 'php') {
      if (code.includes('function main')) return code;
      const functionMatch = code.match(/function\s+([a-zA-Z0-9_$]+)/);
      const functionName = functionMatch ? functionMatch[1] : 'solution';
      return `<?php
${code}
$input = file_get_contents('php://stdin');
if (class_exists('Solution')) {
    $sol = new Solution();
    echo $sol->${functionName}(trim($input));
} else {
    echo ${functionName}(trim($input));
}
?>`;

    } else if (language === 'swift') {
      const functionMatch = code.match(/func\s+([a-zA-Z0-9_$]+)/);
      const functionName = functionMatch ? functionMatch[1] : 'solution';
      return `${code}
import Foundation
let input = readLine() ?? ""
let sol = Solution()
print(sol.${functionName}(input))`;

    } else if (language === 'rust') {
      if (code.includes('fn main')) return code;
      const functionMatch = code.match(/fn\s+([a-zA-Z0-9_$]+)/);
      const functionName = functionMatch ? functionMatch[1] : 'solution';
      return `use std::io::{self, Read};
struct Solution;
${code}
fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    print!("{}", Solution::${functionName}(input.trim().to_string()));
}`;

    } else if (language === 'cpp') {
      if (code.includes('int main')) return code;

      const functionMatch = code.match(/(?:[a-zA-Z0-9_$<>\[\]*&]+\s+)+([a-zA-Z0-9_$]+)\s*\(/);
      const functionName = functionMatch ? functionMatch[1] : 'solution';

      return `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <sstream>

using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

ListNode* arrayToLinkedList(const vector<int>& v) {
    if (v.empty()) return nullptr;
    ListNode* head = new ListNode(v[0]);
    ListNode* curr = head;
    for (size_t i = 1; i < v.size(); ++i) {
        curr->next = new ListNode(v[i]);
        curr = curr->next;
    }
    return head;
}

void printLinkedList(ListNode* head) {
    cout << "[";
    while (head) {
        cout << head->val << (head->next ? "," : "");
        head = head->next;
    }
    cout << "]";
}

${code}

int main() {
    string input;
    if (getline(cin, input)) {
        // Simple JSON-ish array parser [1,2,3]
        vector<int> v;
        string cleaned = "";
        for(char c : input) if(isdigit(c) || c == '-' || c == ',') cleaned += c;
        stringstream ss(cleaned);
        string item;
        while(getline(ss, item, ',')) if(!item.empty()) v.push_back(stoi(item));

        Solution sol;
        auto result = sol.${functionName}(arrayToLinkedList(v));
        
        // Smart output conversion
        // We use type traits or just assume if it returns ListNode*
        // For simplicity, we check if function name suggests linked list
        if (input.find('[') != string::npos) {
             printLinkedList(result);
        } else {
             cout << result;
        }
    }
    return 0;
}`;
    } else if (language === 'java') {
      if (code.includes('public static void main')) return code;

      const functionMatch = code.match(/(?:public|private|protected)?\s+(?:static\s+)?[a-zA-Z0-9_$<>\[\]]+\s+([a-zA-Z0-9_$]+)\s*\(/);
      const functionName = functionMatch ? functionMatch[1] : 'solution';

      return `import java.util.*;
import java.util.stream.*;

class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}

public class Main {
    ${code}

    public static ListNode arrayToLinkedList(int[] arr) {
        if (arr == null || arr.length == 0) return null;
        ListNode head = new ListNode(arr[0]);
        ListNode curr = head;
        for (int i = 1; i < arr.length; i++) {
            curr.next = new ListNode(arr[i]);
            curr = curr.next;
        }
        return head;
    }

    public static void printLinkedList(ListNode head) {
        StringJoiner sj = new StringJoiner(",", "[", "]");
        while (head != null) {
            sj.add(String.valueOf(head.val));
            head = head.next;
        }
        System.out.print(sj.toString());
    }

    public static void main(String[] args) {
        try {
            Scanner sc = new Scanner(System.in);
            if (sc.hasNextLine()) {
                String input = sc.nextLine();
                // Simple parser for [1,2,3]
                String cleaned = input.replaceAll("[\\[\\]\\s]", "");
                int[] v = cleaned.isEmpty() ? new int[0] : 
                          Arrays.stream(cleaned.split(",")).mapToInt(Integer::parseInt).toArray();

                Solution sol = new Solution();
                ListNode head = arrayToLinkedList(v);
                
                // Invoke method dynamically or assume name
                // For simplicity, we just use the detected functionName
                // We assume it takes a ListNode if input was an array
                Object result = sol.${functionName}(head);
                
                if (result instanceof ListNode) {
                    printLinkedList((ListNode)result);
                } else {
                    System.out.print(result);
                }
            }
        } catch (Exception e) {
            System.err.print(e.getMessage());
        }
    }
}`;
    }
    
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
    } else if (statusCode === 400 || statusCode === 401) {
      // 400 is often compilation, 401 is runtime or other
      status = statusCode === 400 ? 'compilation_error' : 'runtime_error';
      stderr = output || '';
    } else {
      status = 'runtime_error';
      stderr = output || 'An internal execution error occurred.';
    }

    return {
      status,
      statusDescription: statusCode === 200 ? 'Accepted' : 
                        statusCode === 400 ? 'Compilation Error' : 'Runtime Error',
      stdout: (stdout || '').toString().trim(),
      stderr: (stderr || '').toString().trim(),
      compileOutput: (compileOutput || '').toString().trim(),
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
   * @param {string} functionName - (Optional) Target function name
   * @returns {Promise<Object>} Test results
   */
  async runTestCases(language, code, testCases, functionName = null) {
    const results = [];
    let passedCount = 0;
    let totalTime = 0;
    let totalMemory = 0;

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      const expected = (testCase.expectedOutput || testCase.expected || '').toString().trim();
      
      try {
        const result = await this.executeCode(language, code, testCase.input, functionName);
        
        const actual = (result.stdout || '').toString().trim();
        const passed = result.status === 'accepted' && actual === expected;
        
        if (passed) passedCount++;

        totalTime += result.time * 1000; // Convert to ms
        totalMemory += result.memory;

        results.push({
          testCase: i + 1,
          passed,
          input: testCase.input,
          expectedOutput: expected,
          actualOutput: actual,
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
