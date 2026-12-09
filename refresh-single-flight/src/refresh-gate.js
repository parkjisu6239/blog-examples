// 토큰 갱신 single-flight 게이트 (브라우저 전용으로 쓴다)
// 만료된 토큰으로 요청이 몰리면 첫 요청(리더)만 보내고, 나머지는 리더가 끝날 때까지 기다린다.

const EXPIRY_BUFFER_MS = 30_000; // 시계 오차를 흡수하는 여유
const GATE_TIMEOUT_MS = 10_000; // 리더 응답이 사라져도 대기자가 영원히 멈추지 않게

export function isExpired(token, now = Date.now()) {
  try {
    const { exp } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
    return typeof exp === 'number' && exp * 1000 - EXPIRY_BUFFER_MS <= now;
  } catch {
    return false; // 못 읽으면 게이트를 쓰지 않고 판단을 서버에 맡긴다
  }
}

let gate = null;

export function acquireGate() {
  if (gate) return gate.promise;
  let resolve;
  const promise = new Promise((r) => (resolve = r));
  const timer = setTimeout(releaseGate, GATE_TIMEOUT_MS);
  gate = { promise, release: () => { clearTimeout(timer); resolve(); } };
  return 'leader';
}

export function releaseGate() {
  if (!gate) return;
  const current = gate;
  gate = null;
  current.release();
}
