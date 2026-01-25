# Quick Debug Test

Let's verify the Judge0 configuration is working:

1. Check if environment variables are loaded
2. Test the API key directly

Add this temporary logging to see what's happening:

In `backend/src/services/judge0Service.js`, add after line 16:

```javascript
console.log("Judge0 Config:", {
  baseURL: this.baseURL,
  hasApiKey: !!this.apiKey,
  apiKeyFirst10: this.apiKey ? this.apiKey.substring(0, 10) + "..." : "MISSING",
  apiHost: this.apiHost,
});
```

This will show us if the API key is being loaded correctly.

Restart the backend and check the console output when the server starts.
