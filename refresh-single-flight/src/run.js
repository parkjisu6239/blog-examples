// 의존성 없이 npm start (node src/run.js) 로 실행한다.
// 모의 API 서버는 만료된 액세스 토큰을 받으면 인증 서버에 갱신을 요청하고, 새 토큰을 응답 헤더에 실어 준다.
import { isExpired, acquireGate, releaseGate } from './refresh-gate.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const makeToken = (expSec, id) =>
  ['e30', Buffer.from(JSON.stringify({ exp: expSec, id })).toString('base64url'), 'sig'].join('.');

function createServer() {
  const stats = { refreshCalls: 0 };
  let seq = 0;
  async function handle(headers) {
    await sleep(5 + Math.random() * 20);
    if (isExpired(headers['x-access-token'])) {
      stats.refreshCalls += 1; // 인증 서버로 가는 갱신 요청
      await sleep(30);
      seq += 1;
      return { body: 'ok', headers: { 'x-new-access-token': makeToken(Math.floor(Date.now() / 1000) + 3600, seq) } };
    }
    return { body: 'ok', headers: {} };
  }
  return { handle, stats };
}

async function run({ useGate, parallel = 10 }) {
  const server = createServer();
  const session = { accessToken: makeToken(Math.floor(Date.now() / 1000) - 60, 0) }; // 이미 만료

  async function request() {
    const config = {};
    // 요청 인터셉터
    if (useGate && isExpired(session.accessToken)) {
      const result = acquireGate();
      if (result === 'leader') config.isLeader = true;
      else await result; // 리더가 새 토큰을 저장할 때까지 대기
    }
    try {
      const res = await server.handle({ 'x-access-token': session.accessToken });
      // 응답 인터셉터
      if (res.headers['x-new-access-token']) session.accessToken = res.headers['x-new-access-token'];
      return res;
    } finally {
      if (config.isLeader) releaseGate(); // 실패해도 대기자를 풀어 준다
    }
  }

  await Promise.all(Array.from({ length: parallel }, request));
  return server.stats.refreshCalls;
}

const before = await run({ useGate: false });
const after = await run({ useGate: true });
console.log(`동시 요청 10개 · 게이트 없음: 갱신 ${before}회`);
console.log(`동시 요청 10개 · 게이트 있음: 갱신 ${after}회`);
console.assert(before === 10 && after === 1, 'unexpected refresh count');
