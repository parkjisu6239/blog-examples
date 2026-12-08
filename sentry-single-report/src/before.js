// 수정 전: 데코레이터 하나가 재시도·리포트·종료를 모두 하고, 실패를 삼킨 뒤 undefined를 돌려준다.
// TypeScript 데코레이터(@ApiCall) 대신, 빌드 없이 돌리려고 함수로 감싼다.
import { sentry, reporter, sleep, fakeFetch, session } from './shared.js';

export function apiCall(name, method) {
  return async function (...args) {
    try {
      return await method.apply(this, args);
    } catch {
      await sleep(10); // 실제로는 1초
      try {
        return await method.apply(this, args);
      } catch {
        reporter.sendErrorLog();                         // ①
        sentry.captureMessage(`[${name}] API 호출 실패`); // ②
        session.end();
        // 다시 던지지 않음 → undefined
      }
    }
  };
}

export const api = {
  loadStep: apiCall('다음 단계 조회', () => fakeFetch.request()),
};
