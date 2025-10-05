import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,               // virtual users
  duration: '30s',       // total test duration
  thresholds: {
    // ✅ Average response time should be < 500 ms
    http_req_duration: [
      'avg<500',          // mean < 0.5 s
      'p(95)<2000'        // 95% of requests < 2 s
    ],
    http_req_failed: ['rate<0.01'], // <1% failed requests
  },
};

export default function () {
  const res = http.get('http://backend:4000/'); // adjust endpoint if needed

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response < 2s': (r) => r.timings.duration < 2000,
    'avg near 0.5s (soft check)': (r) => r.timings.duration <= 500, // softer upper bound
  });

  sleep(1);

    // 🧭 Test 2: POST request to /users with unique payload
  const uniqueEmail = `test_${__VU}_${Date.now()}@test.com`; // unique per VU & time
  const payload = JSON.stringify({
    user_email: uniqueEmail,
    password: '123456',
    user_permission: 'staff',
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
  };

  const postRes = http.post('http://backend:4000/users', payload, params);
  check(postRes, {
    'POST /users status is 200 or 201': (r) => r.status === 200 || r.status === 201,
    'POST /users < 2s': (r) => r.timings.duration < 2000,
  });

  sleep(1);
}