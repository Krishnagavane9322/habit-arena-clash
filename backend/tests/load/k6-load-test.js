import { check, sleep } from 'k6';
import http from 'k6/http';

export let options = {
  stages: [
    { duration: '1m', target: 20 }, // Ramp up
    { duration: '3m', target: 50 }, // Sustained load
    { duration: '1m', target: 100 }, // Spike
    { duration: '1m', target: 0 },  // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests must finish within 500ms
    http_req_failed: ['rate<0.01'],    // Less than 1% failure rate
  },
};

const BASE_URL = 'https://api.habitarena.com';

export default function () {
  // Test Public Endpoints
  let healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, { 'health check returns 200': (r) => r.status === 200 });

  // Test Leaderboard (Cached)
  let lbRes = http.get(`${BASE_URL}/api/leaderboard?timeframe=weekly`);
  check(lbRes, { 'leaderboard returns 200': (r) => r.status === 200 });

  // Test Profile Fetch
  let profileRes = http.get(`${BASE_URL}/api/profile/latest`);
  check(profileRes, { 'profile check 200': (r) => r.status === 200 });

  sleep(1);
}
