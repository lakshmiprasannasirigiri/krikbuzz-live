const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const path = require('node:path'), os = require('node:os');

const PORT = 3999, URL_ = `http://localhost:${PORT}`, M = '/api/matches/demo';
let server, fan, admin;

async function call(p, body, token) {
  const r = await fetch(URL_ + p, {
    method: body ? 'POST' : 'GET',
    headers: token ? { Authorization: 'Bearer ' + token } : {},
    body: body && JSON.stringify(body)
  });
  return { status: r.status, body: await r.json() };
}

test.before(async () => {
  server = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT, DB: path.join(os.tmpdir(), `krik-test-${Date.now()}.db`), LLM_KEY: '',
      ADMIN_EMAIL: 'admin@test.com', ADMIN_PASSWORD: 'admin-pass' }
  });
  for (let i = 0; i < 50; i++) {
    try { await call('/api/health'); break; } catch { await new Promise(r => setTimeout(r, 100)); }
  }
  fan = (await call('/api/auth/signup', { email: 'fan@test.com', password: 'secret1', name: 'Fan' })).body.token;
  admin = (await call('/api/auth/login', { email: 'admin@test.com', password: 'admin-pass' })).body.token;
});
test.after(() => server.kill());

test('health', async () => assert.deepStrictEqual((await call('/api/health')).body, { status: 'ok' }));

test('login works and rejects a wrong password', async () => {
  assert.ok((await call('/api/auth/login', { email: 'fan@test.com', password: 'secret1' })).body.token);
  assert.strictEqual((await call('/api/auth/login', { email: 'fan@test.com', password: 'nope' })).status, 401);
});

test('only admin can simulate', async () => {
  assert.strictEqual((await call(M + '/simulate', {}, fan)).status, 403);
  assert.strictEqual((await call(M + '/simulate', {}, admin)).status, 200);
});

test('balls after seq are in order', async () => {
  await call(M + '/simulate', {}, admin);
  const { balls } = (await call(M + '/balls?since=1')).body;
  assert.ok(balls.length);
  balls.forEach((b, i) => assert.strictEqual(b.seq, i + 2));
});

test('websocket replays missed balls first', async () => {
  const ws = new WebSocket(`ws://localhost:${PORT}/ws?matchId=demo&since=0`);
  const first = await new Promise((ok, no) => { ws.onmessage = e => ok(JSON.parse(e.data)); ws.onerror = no; });
  ws.close();
  assert.strictEqual(first.type, 'ball');
  assert.strictEqual(first.seq, 1);
});

test('one prediction per over', async () => {
  const { score } = (await call(M)).body;
  const [o, b] = score.overs.split('.').map(Number), legal = o * 6 + b;
  const pick = { innings: score.innings, over: legal ? Math.floor((legal - 1) / 6) + 1 : 0, bucket: '6-10' };
  assert.strictEqual((await call(M + '/predictions', pick, fan)).status, 201);
  assert.strictEqual((await call(M + '/predictions', pick, fan)).status, 409);
});

test('chat blocks abuse and limits rate', async () => {
  assert.strictEqual((await call(M + '/chat', { text: 'you idiot' }, fan)).status, 422);
  for (let i = 0; i < 4; i++) assert.strictEqual((await call(M + '/chat', { text: 'go team' }, fan)).status, 201);
  assert.strictEqual((await call(M + '/chat', { text: 'again' }, fan)).status, 429);
});

test('ask refuses what the data cannot answer', async () => {
  const r = await call(M + '/ask', { question: 'Who will win the next world cup?' }, fan);
  assert.match(r.body.answer, /can't answer/);
});
