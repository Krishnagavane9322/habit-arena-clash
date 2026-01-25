# Free Judge0 Alternatives

## Option 1: Self-Hosted Judge0 (100% Free, Unlimited) ⭐ RECOMMENDED

### Requirements

- Docker Desktop installed
- 2GB RAM available

### Setup (5 minutes)

1. **Install Docker Desktop** (if not installed):
   - Download from https://www.docker.com/products/docker-desktop
   - Install and start Docker

2. **Run Judge0 Container**:

   ```bash
   docker run -d -p 2358:2358 --name judge0 judge0/judge0:latest
   ```

3. **Update `.env`**:

   ```bash
   # Replace the RapidAPI config with:
   JUDGE0_URL=http://localhost:2358
   # Remove these lines:
   # JUDGE0_API_KEY=...
   # JUDGE0_API_HOST=...
   ```

4. **Update `judge0Service.js`**:
   The service needs to be modified to work without RapidAPI headers.

5. **Restart Backend**:
   ```bash
   npm run dev
   ```

### Pros

- ✅ 100% Free
- ✅ Unlimited requests
- ✅ No rate limits
- ✅ Works offline
- ✅ Full control

### Cons

- ❌ Requires Docker
- ❌ Uses ~500MB RAM

---

## Option 2: Judge0 CE Free Tier (Free but Limited)

### Setup

1. Go to https://ce.judge0.com
2. Use the public API endpoint: `https://ce.judge0.com`
3. No API key required!

### Update `.env`:

```bash
JUDGE0_URL=https://ce.judge0.com
# Remove API key and host lines
```

### Pros

- ✅ No signup required
- ✅ No API key needed
- ✅ No Docker required

### Cons

- ❌ Shared public instance (slower)
- ❌ May have rate limits
- ❌ Less reliable

---

## Option 3: Piston API (Alternative Code Execution)

Piston is another free code execution engine.

### Setup

1. Use public endpoint: `https://emkc.org/api/v2/piston`
2. Different API format (requires code changes)

### Pros

- ✅ Free
- ✅ No signup
- ✅ Multiple languages

### Cons

- ❌ Requires rewriting `judge0Service.js`
- ❌ Different API structure

---

## Recommended Solution: Self-Hosted Judge0

I'll help you set this up! Here's what we'll do:

1. **Modify `judge0Service.js`** to work with local Judge0
2. **Update `.env`** to use localhost
3. **Provide Docker command** to run Judge0

This gives you:

- Unlimited code executions
- No API keys needed
- Fast execution (local)
- Complete privacy

Would you like me to:

1. Set up self-hosted Judge0 (requires Docker)?
2. Try the free public Judge0 endpoint?
3. Keep RapidAPI but help you get the free API key?
