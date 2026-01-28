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
      }, {
        timeout: 15000 // 15 seconds timeout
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
    
    // If result is undefined/null and we have at least one argument, 
    // it might be an in-place modification problem (like reverse string)
    if ((result === undefined || result === null) && args.length > 0) {
      finalResult = args[0];
    }
    
    if (finalResult instanceof ListNode) {
      finalResult = linkedListToArray(finalResult);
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
from typing import *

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
        # If result is None and we have at least one argument, 
        # it might be an in-place modification problem (like reverse string)
        if result is None and len(final_args) > 0:
            result = final_args[0]
            
        if isinstance(result, ListNode):
            result = linkedListToArray(result)
            
        if isinstance(result, (dict, list)):
            print(json.dumps(result, separators=(',', ':')), end='')
        else:
            print(result, end='')
            
    except Exception as e:
        # Re-raise the exception to let the raw stack trace through to JDoodle
        raise e

if __name__ == "__main__":
    main()`;
    } else if (language === 'csharp') {
      if (code.includes('static void Main')) return code;

      return `using System;
using System.Collections.Generic;
using System.Linq;

public class ListNode {
    public int val;
    public ListNode next;
    public ListNode(int x) { val = x; }
}

public class Solution {
    ${code}
}

public class Program {
    public static void Main() {
        try {
            string input = Console.ReadLine();
            var sol = new Solution();
            
            // Heuristic for Reverse String (vector<char>) or similar
            if (input.Contains("[") && (input.Contains("\\\"") || input.Contains("'"))) {
                 // Simplified: parse into char array
                 var chars = input.Replace("[", "").Replace("]", "").Replace("\\\"", "").Replace("'", "").Replace(",", "").Trim().ToCharArray();
                 // This is tricky in C# without reflection, but let's try calling by name
                 var method = typeof(Solution).GetMethod("${functionName}");
                 if (method != null) {
                     var result = method.Invoke(sol, new object[] { chars });
                     if (method.ReturnType == typeof(void)) {
                         Console.Write("[" + string.Join(",", chars.Select(c => "\\\"" + c + "\\\"")) + "]");
                         return;
                     }
                 }
            }
            
            // Fallback: expect direct input/output matching for basics
            var targetMethod = typeof(Solution).GetMethod("${functionName}");
            if (targetMethod != null) {
                // Simplified argument parsing
                var result = targetMethod.Invoke(sol, new object[] { input });
                Console.Write(result);
            }
        } catch (Exception) {}
    }
}`;
    } else if (language === 'ruby') {
      return `require 'json'
${code}
begin
  input_data = STDIN.read.strip
  parsed_input = input_data.empty? ? nil : JSON.parse(input_data)
rescue
  parsed_input = input_data
end

sol = Solution.new rescue nil
if sol && sol.respond_to?(:${functionName})
  result = sol.${functionName}(parsed_input)
  # If it returns nil, assume in-place modification of first arg
  result = parsed_input if result.nil? && !parsed_input.nil?
  print result.is_a?(Enumerable) ? result.to_json : result
else
  # Fallback to top-level function
  if respond_to?(:${functionName})
    result = send(:${functionName}, parsed_input)
    result = parsed_input if result.nil? && !parsed_input.nil?
    print result.is_a?(Enumerable) ? result.to_json : result
  end
end`;

    } else if (language === 'go') {
      return `package main
import (
    "fmt"
    "os"
    "io"
    "encoding/json"
    "strings"
)

${code}

func main() {
    input, _ := io.ReadAll(os.Stdin)
    var parsed interface{}
    json.Unmarshal(input, &parsed)
    
    sol := &Solution{}
    // We assume the student uses Method names starting with Uppercase for Go (exported)
    // and we try to call the targetFunctionName.
    // In Go, reflection is needed for dynamic calling.
    
    // For now, let's just support direct call if possible or fallback
    // Since Go is strictly typed, generic calling without reflection is very hard.
    // However, most Go problems will follow a simple pattern.
    fmt.Print(${functionName}(string(input)))
}`;

    } else if (language === 'php') {
      return `<?php
${code}
$input = trim(file_get_contents('php://stdin'));
$parsed = json_decode($input, true) ?? $input;

if (class_exists('Solution')) {
    $sol = new Solution();
    $result = $sol->${functionName}($parsed);
    // Handle in-place modification
    if ($result === null) $result = $parsed;
    echo is_array($result) ? json_encode($result) : $result;
} else if (function_exists('${functionName}')) {
    $result = ${functionName}($parsed);
    if ($result === null) $result = $parsed;
    echo is_array($result) ? json_encode($result) : $result;
}
?>`;

    } else if (language === 'swift') {
      return `import Foundation
${code}
let input = readLine() ?? ""
let data = input.data(using: .utf8)!
let parsed = try? JSONSerialization.jsonObject(with: data, options: [])

let sol = Solution()
// Swift also needs reflection or hardcoded call
// For now, call the method and handle result
let result = sol.${functionName}(input)
if let arr = result as? [Any] {
    let jsonData = try! JSONSerialization.data(with_jsonObject: arr)
    print(String(data: jsonData, encoding: .utf8)!)
} else {
    print(result)
}`;

    } else if (language === 'rust') {
      return `use std::io::{self, Read};
${code}
fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let sol = Solution {};
    let result = sol.${functionName}(input.trim().to_string());
    print!("{}", result);
}`;

    } else if (language === 'cpp') {
      if (code.includes('int main')) return code;

      return `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <sstream>
#include <map>
#include <set>
#include <queue>
#include <stack>
#include <type_traits>

using namespace std;

// Common helper structure for Linked List
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

// Common helper structure for Binary Tree
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
};

${code}

// Robust Output Serializer
template<typename T> void serialize(const T& val) { cout << val; }
void serialize(const string& s) { cout << "\\\"" << s << "\\\""; }
void serialize(const bool& b) { cout << (b ? "true" : "false"); }
template<typename T> void serialize(const vector<T>& v) {
    cout << "[";
    for(size_t i=0; i<v.size(); ++i) {
        serialize(v[i]);
        if(i < v.size()-1) cout << ",";
    }
    cout << "]";
}

// Basic Input Parser
string trim(string s) {
    s.erase(0, s.find_first_not_of(" \\t\\n\\r"));
    s.erase(s.find_last_not_of(" \\t\\n\\r") + 1);
    return s;
}

vector<string> splitArgs(string input) {
    vector<string> args;
    int balance = 0;
    string current = "";
    for(char c : input) {
        if (c == '[' || c == '(' || c == '{') balance++;
        else if (c == ']' || c == ')' || c == '}') balance--;
        
        if (c == ',' && balance == 0) {
            args.push_back(trim(current));
            current = "";
        } else {
            current += c;
        }
    }
    args.push_back(trim(current));
    return args;
}

int parseAsInt(string s) { return stoi(s); }
string parseAsString(string s) {
    if (s.size() >= 2 && (s[0] == '"' || s[0] == '\\'')) return s.substr(1, s.size()-2);
    return s;
}
vector<int> parseAsVectorInt(string s) {
    vector<int> v;
    string cleaned = "";
    for(char c : s) if(isdigit(c) || c == '-' || c == ',') cleaned += c;
    stringstream ss(cleaned);
    string item;
    while(getline(ss, item, ',')) if(!item.empty()) v.push_back(stoi(item));
    return v;
}

int main() {
    string fullInput;
    string line;
    while(getline(cin, line)) fullInput += line;
    
    auto args = splitArgs(fullInput);
    Solution sol;
    
    // Heuristic: call the function based on the name.
    // For now, we still need to know WHICH function to call and with WHAT types.
    // In a real environment, this main is generated PER PROBLEM.
    // Here, we'll try to guess if it's the "twoSum" pattern (vec, int) or similar.
    
    // For "Two Sum" case: [int, int, ...], target
    if (args.size() == 2 && args[0].find("[") != string::npos) {
        auto v = parseAsVectorInt(args[0]);
        auto target = parseAsInt(args[1]);
        auto res = sol.${functionName}(v, target);
        serialize(res);
    } else if (args.size() == 1) {
        if (args[0].find("[") != string::npos) {
            auto v = parseAsVectorInt(args[0]);
            // If function is void, assume in-place
            // sol.${functionName}(v); serialize(v);
            // This needs better detection. For now, try return value first.
            auto res = sol.${functionName}(v);
            serialize(res);
        } else {
            auto res = sol.${functionName}(args[0]);
            serialize(res);
        }
    }
    return 0;
}
`;
    } else if (language === 'java') {
      if (code.includes('public static void main')) return code;

      return `import java.util.*;
import java.util.stream.*;
import java.lang.reflect.*;

class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode() {}
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

public class Main {
    ${code}

    public static void main(String[] args) {
        try {
            Scanner sc = new Scanner(System.in);
            StringBuilder sb = new StringBuilder();
            while(sc.hasNextLine()) sb.append(sc.nextLine());
            String input = sb.toString().trim();
            
            Solution sol = new Solution();
            Method targetMethod = null;
            for (Method m : Solution.class.getDeclaredMethods()) {
                if (m.getName().equals("${functionName}")) {
                    targetMethod = m;
                    break;
                }
            }
            
            if (targetMethod == null) {
                System.err.print("Method ${functionName} not found");
                return;
            }
            
            Class<?>[] paramTypes = targetMethod.getParameterTypes();
            List<String> argStrings = splitArgs(input);
            Object[] parsedArgs = new Object[paramTypes.length];
            
            for (int i = 0; i < Math.min(argStrings.size(), paramTypes.length); i++) {
                parsedArgs[i] = parseArg(argStrings.get(i), paramTypes[i]);
            }
            
            Object result = targetMethod.invoke(sol, parsedArgs);
            if (targetMethod.getReturnType() == void.class) {
                System.out.print(formatOutput(parsedArgs[0]));
            } else {
                System.out.print(formatOutput(result));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private static List<String> splitArgs(String input) {
        List<String> args = new ArrayList<>();
        int balance = 0;
        StringBuilder current = new StringBuilder();
        for (char c : input.toCharArray()) {
            if (c == '[' || c == '(' || c == '{') balance++;
            else if (c == ']' || c == ')' || c == '}') balance--;
            
            if (c == ',' && balance == 0) {
                args.add(current.toString().trim());
                current = new StringBuilder();
            } else {
                current.append(c);
            }
        }
        args.add(current.toString().trim());
        return args;
    }
    
    private static Object parseArg(String input, Class<?> type) {
        if (type == int.class || type == Integer.class) return Integer.parseInt(input);
        if (type == String.class) return input.replace("\"", "").replace("'", "");
        if (type == boolean.class || type == Boolean.class) return Boolean.parseBoolean(input);
        
        if (type == int[].class) {
            String cleaned = input.replaceAll("[\\[\\]\\s]", "");
            if (cleaned.isEmpty()) return new int[0];
            return Arrays.stream(cleaned.split(",")).mapToInt(Integer::parseInt).toArray();
        }
        if (type == int[][].class) {
            // Very basic nested array parsing
            String content = input.substring(1, input.length() - 1).trim();
            List<String> rows = splitArgs(content);
            int[][] arr = new int[rows.size()][];
            for(int i=0; i<rows.size(); i++) arr[i] = (int[])parseArg(rows.get(i), int[].class);
            return arr;
        }
        return null;
    }
    
    private static String formatOutput(Object obj) {
        if (obj == null) return "null";
        if (obj instanceof int[]) return Arrays.toString((int[])obj).replace(" ", "");
        if (obj instanceof Object[]) return Arrays.deepToString((Object[])obj).replace(" ", "");
        if (obj instanceof List) return obj.toString().replace(" ", "");
        return String.valueOf(obj);
    }
}
`;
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

    // Execute all test cases in parallel for better performance and to avoid sequential hang
    const testCasePromises = testCases.map(async (testCase, i) => {
      const expected = (testCase.expectedOutput || testCase.expected || '').toString().trim();
      
      try {
        const result = await this.executeCode(language, code, testCase.input, functionName);
        
        const actual = (result.stdout || '').toString().trim();
        const passed = result.status === 'accepted' && this.compareOutputs(actual, expected);
        
        return {
          testCase: i + 1,
          passed,
          input: testCase.input,
          expectedOutput: expected,
          actualOutput: actual,
          error: result.stderr || result.compileOutput || result.message,
          executionTime: result.time * 1000, // ms
          memory: result.memory * 1024, // Convert KB to bytes
          status: result.status,
          rawResult: result // Keep for aggregation
        };
      } catch (error) {
        return {
          testCase: i + 1,
          passed: false,
          input: testCase.input,
          expectedOutput: expected,
          actualOutput: '',
          error: error.message,
          executionTime: 0,
          memory: 0,
          status: 'runtime_error'
        };
      }
    });

    const executionResults = await Promise.all(testCasePromises);

    for (const result of executionResults) {
      if (result.passed) passedCount++;
      if (result.rawResult) {
        totalTime += (result.rawResult.time || 0) * 1000;
        totalMemory += (result.rawResult.memory || 0);
      }
      results.push(result);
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
   * Compare actual and expected outputs semantically
   * @param {string} actual - Actual output from code execution
   * @param {string} expected - Expected output from test case
   * @returns {boolean} Whether they match
   */
  compareOutputs(actual, expected) {
    actual = actual.trim();
    expected = expected.trim();

    if (actual === expected) return true;

    // Helper to normalize strings (remove spaces, merge quotes, lowercase booleans/nulls)
    const normalize = (s) => {
      if (!s) return '';
      return s.replace(/\s+/g, '')
              .replace(/\"/g, "'")
              .replace(/\bTrue\b/g, 'true')
              .replace(/\bFalse\b/g, 'false')
              .replace(/\bNone\b/g, 'null');
    };

    if (normalize(actual) === normalize(expected)) return true;

    // Try JSON comparison (deep equality)
    try {
      const actualObj = JSON.parse(actual.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null'));
      const expectedObj = JSON.parse(expected.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null'));
      return JSON.stringify(actualObj) === JSON.stringify(expectedObj);
    } catch (e) {
      // Not JSON, or different structures
    }

    return false;
  }
}

module.exports = new JDoodleService();
