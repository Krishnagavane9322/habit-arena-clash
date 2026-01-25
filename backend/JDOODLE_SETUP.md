# JDoodle API Setup Guide

## Step 1: Get Free API Credentials

1. Go to https://www.jdoodle.com/compiler-api
2. Click "Sign Up" (top right)
3. Fill in your details and create account
4. After login, go to "My Account" or "API" section
5. You'll see your:
   - **Client ID** (looks like: `abc123def456...`)
   - **Client Secret** (looks like: `xyz789abc123...`)

## Step 2: Add to .env

Open `backend/.env` and add:

```bash
JDOODLE_CLIENT_ID=your_actual_client_id_here
JDOODLE_CLIENT_SECRET=your_actual_client_secret_here
```

## Step 3: Restart Backend

```bash
# In backend terminal
Ctrl+C
npm run dev
```

## Free Tier Limits

- **200 credits per day**
- **1 credit = 1 code execution**
- Resets daily
- More than enough for development!

## Supported Languages

- ✅ JavaScript (Node.js)
- ✅ Python 3
- ✅ C++ (GCC 17)
- ✅ Java (JDK)

## Benefits over Judge0

- ✅ More reliable
- ✅ Simpler API
- ✅ No subscription issues
- ✅ Synchronous execution (faster)
- ✅ Better error messages

## Testing

After setup, try running code in the DSA Arena. You should see:

```
🔧 JDoodle Configuration: {
  hasClientId: true,
  hasClientSecret: true,
  clientIdPreview: 'abc123def4...'
}
✅ JDoodle configured successfully
```

Then your code execution will work perfectly!
