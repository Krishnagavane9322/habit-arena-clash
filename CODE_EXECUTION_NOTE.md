# Code Execution Note

**Current Status:** Mock Implementation

## Overview

The code execution feature in the IDE Modal and Question Modal currently uses a mock implementation with setTimeout to simulate code running. This is a placeholder for demonstration purposes.

## To Implement Real Code Execution

You have two main options:

### Option 1: Judge0 API (Recommended)

- **Service:** https://judge0.com/
- **Pros:** Supports 60+ languages, secure sandboxing, easy integration
- **Cons:** Requires API key, rate limits on free tier
- **Setup:**
  1. Sign up for Judge0 API key
  2. Add `JUDGE0_API_KEY` to `.env`
  3. Update submission endpoints to call Judge0 API
  4. Parse and return test results

### Option 2: Piston API

- **Service:** https://github.com/engineer-man/piston
- **Pros:** Free, open-source, self-hostable
- **Cons:** Requires server setup for production use
- **Setup:**
  1. Use public API or self-host
  2. Update submission endpoints to call Piston API
  3. Parse and return test results

### Option 3: Custom Sandbox (Advanced)

- Build your own Docker-based code execution environment
- Requires significant security considerations
- Not recommended unless you have specific requirements

## Current Mock Behavior

- Simulates 2-second execution time
- Returns fake "All tests passed" message
- No actual code compilation or execution

## Files to Update

- `src/components/ide/IDEModal.tsx` - Remove mock execution
- `src/components/dsa/QuestionModal.tsx` - Remove mock execution
- `backend/src/controllers/codingController.js` - Add real execution logic
- `backend/src/controllers/dsaController.js` - Add real execution logic

## Security Considerations

- Never execute user code directly on your server
- Always use sandboxed environments
- Implement rate limiting
- Validate and sanitize all inputs
- Set execution timeouts
- Limit memory and CPU usage

For now, the mock implementation allows users to submit solutions and earn XP, but does not validate the actual code correctness.
