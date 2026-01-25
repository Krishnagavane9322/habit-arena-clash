# Judge0 API Setup Instructions

## What is Judge0?

Judge0 is a code execution system that safely runs code in multiple programming languages. It's used by the DSA Arena to execute user-submitted code against test cases.

## How to Get Your API Key

1. **Sign up for RapidAPI**:
   - Go to [https://rapidapi.com](https://rapidapi.com)
   - Create a free account

2. **Subscribe to Judge0 CE**:
   - Visit [https://rapidapi.com/judge0-official/api/judge0-ce](https://rapidapi.com/judge0-official/api/judge0-ce)
   - Click "Subscribe to Test"
   - Choose the **FREE plan** (50 requests/day)
   - Click "Subscribe"

3. **Get Your API Key**:
   - After subscribing, you'll see your API key in the "Code Snippets" section
   - Look for `X-RapidAPI-Key` in the headers
   - Copy this key

4. **Add to .env File**:

   ```bash
   JUDGE0_API_KEY=your_actual_api_key_here
   ```

5. **Restart the Backend**:
   - Stop the backend server (Ctrl+C)
   - Run `npm run dev` again

## Free Plan Limits

- **50 requests per day**
- **1 request per second**
- Perfect for development and testing

## Paid Plans (Optional)

If you need more requests:

- **Basic**: $10/month - 2,000 requests/day
- **Pro**: $50/month - 10,000 requests/day
- **Ultra**: $200/month - 50,000 requests/day

## Alternative: Self-Hosted Judge0

For unlimited requests, you can self-host Judge0:

1. Follow instructions at [https://github.com/judge0/judge0](https://github.com/judge0/judge0)
2. Update `.env`:
   ```bash
   JUDGE0_URL=http://localhost:2358
   # Remove JUDGE0_API_KEY and JUDGE0_API_HOST
   ```

## Troubleshooting

**401 Error (Unauthorized)**:

- Check that your API key is correct
- Make sure you've subscribed to the Judge0 CE API

**429 Error (Rate Limit)**:

- You've exceeded the free plan limit (50 requests/day)
- Wait 24 hours or upgrade to a paid plan
- Consider self-hosting for unlimited requests

**Connection Errors**:

- Check your internet connection
- Verify the JUDGE0_URL is correct
