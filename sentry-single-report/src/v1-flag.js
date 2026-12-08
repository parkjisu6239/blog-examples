// 1차 수정: "한 번만 보낸다" 플래그를 API가 실패하는 순간 켠다.
import { sentry, sleep, fakeFetch, session } from './shared.js';

export const reportedOnce = { value: false };

export function apiCall(name, method, { endSession = true } = {}) {
  return async function (...args) {
    try {
      return await method.apply(this, args);
    } catch {
      await sleep(10);
      try {
        return await method.apply(this, args);
      } catch {
        if (!reportedOnce.value) {
          sentry.captureMessage(`[${name}] API 호출 실패`);
          reportedOnce.value = true; // 부가 기능 API가 실패해도 켜진다
        }
        if (endSession) session.end();
      }
    }
  };
}

export const api = {
  translate: apiCall('번역', () => fakeFetch.request(), { endSession: false }),
};
