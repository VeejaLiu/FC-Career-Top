import assert from 'node:assert/strict';
import WebSocket from 'ws';
const base = process.env.TEST_API_URL || 'http://localhost:8888';
const origin = 'http://localhost:3000';
const ip = `198.51.100.${Math.floor(Math.random() * 250) + 1}`;
const email = `sessions_${Date.now()}@example.test`;
let password = 'WorkerTest!123';
async function request(path, { cookie, body, method, origin: requestOrigin = origin } = {}) {
  const response = await fetch(base + path, { method: method || (body === undefined ? 'GET' : 'POST'), headers: { Origin: requestOrigin, 'CF-Connecting-IP': ip, ...(cookie ? { Cookie: cookie } : {}), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return { response, data: await response.json() };
}
await request('/api/v1/user/register', { body: { email, password, confirmPassword: password } });
async function login() {
  const { response, data } = await request('/api/v1/user/login', { body: { email, password } });
  assert.equal(data.success, true, JSON.stringify(data));
  const cookie = response.headers.get('set-cookie');
  assert.ok(cookie && /HttpOnly/i.test(cookie), 'login must set an HttpOnly session cookie');
  assert.equal(data.data.token, undefined, 'login must not expose a token');
  return cookie.split(';')[0];
}
assert.equal((await request('/api/v1/user/login', { body: { email, password }, origin: 'https://untrusted.example' })).response.status, 403);
const first = await login();
const second = await login();
assert.notEqual(first, second);
assert.equal((await request('/api/v1/user/info', { cookie: first })).response.status, 200);
assert.equal((await request('/api/v1/user/info', { cookie: second })).response.status, 200);
const socket = new WebSocket(base.replace(/^http/, 'ws') + '/ws', { headers: { Cookie: second, Origin: origin } });
await new Promise((resolve, reject) => { socket.once('open', resolve); socket.once('error', reject); });
assert.equal((await request('/api/v1/user/logout', { cookie: first, body: {} })).response.status, 200);
assert.equal((await request('/api/v1/user/info', { cookie: first })).response.status, 401);
assert.equal((await request('/api/v1/user/info', { cookie: second })).response.status, 200);
assert.equal(socket.readyState, WebSocket.OPEN);
assert.equal((await request('/api/v1/user/password', { cookie: second, body: { oldPassword: password, newPassword: 'Changed!123', confirmNewPassword: 'Changed!123' } })).response.status, 200);
assert.equal((await request('/api/v1/user/info', { cookie: second })).response.status, 401);
socket.terminate();
password = 'Changed!123';
const sessions = [];
for (let i = 0; i < 11; i++) sessions.push(await login());
assert.equal((await request('/api/v1/user/info', { cookie: sessions[0] })).response.status, 401);
assert.equal((await request('/api/v1/user/info', { cookie: sessions[10] })).response.status, 200);
assert.equal((await request('/api/v1/user/logout', { cookie: sessions[10], body: {}, origin: 'https://untrusted.example' })).response.status, 403);
console.log('PASS: independent sessions, current-session logout, password revocation, and socket isolation');
