// 가짜 Sentry, 가짜 fetch, 세션, 전역 리스너. 실제 SDK 없이 "몇 건이 전송됐는가"만 센다.

export const sentry = {
  events: [],
  captureMessage(message) { this.events.push(`message: ${message}`); },
  captureException(error) { this.events.push(`exception: ${error?.name}: ${error?.message}`); },
  reset() { this.events = []; },
};

// 공용 로그 전송 함수. 내부에서 captureMessage를 한 번 더 부른다(중복의 첫 번째 원인).
export const reporter = {
  sendErrorLog() { sentry.captureMessage('[error] 예외 상황 로그'); },
  sendApiError(name) { sentry.captureMessage(`[${name}] API 호출 실패`); },
};

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const isAbortError = (e) => e instanceof Error && e.name === 'AbortError';

// 항상 실패하는 가짜 fetch
export const fakeFetch = {
  calls: 0,
  async request() {
    this.calls += 1;
    await sleep(1);
    throw new Error('503 Service Unavailable');
  },
  reset() { this.calls = 0; },
};

// 세션: 종료 안내를 재생하는 동안(비동기)에는 아직 "종료 중"이 아니다.
export const session = {
  closing: false,
  endCalls: 0,
  end() {
    this.endCalls += 1;
    setTimeout(() => { this.closing = true; }, 20);
  },
  reset() { this.closing = false; this.endCalls = 0; },
};

// 브라우저의 window 'unhandledrejection' 대신 Node의 'unhandledRejection'으로 흉내 낸다.
export function installGlobalListener({ skipIf = () => false } = {}) {
  const handler = (reason) => {
    if (session.closing || skipIf()) return;
    sentry.captureException(reason); // ③
    reporter.sendErrorLog();         // ④
    session.end();
  };
  process.on('unhandledRejection', handler);
  return () => process.off('unhandledRejection', handler);
}
