// 2차 수정: 리포트는 apiCall에서 한 번만 하고 다시 던진다.
// 실패를 어떻게 처리할지는 바깥 래퍼(endSessionOnFail / ignoreOnFail)가 정한다.
import { reporter, sleep, isAbortError, fakeFetch, session } from './shared.js';

export const reportedOnce = { value: false };

export function apiCall(name, method, retries = 2) {
  return async function (...args) {
    for (let attempt = 0; ; attempt++) {
      try {
        return await method.apply(this, args);
      } catch (error) {
        if (isAbortError(error)) return;
        if (attempt >= retries) {
          reporter.sendApiError(name, error); // 리포트는 여기서 한 번만
          throw error;                        // 삼키지 않고 바깥으로
        }
        await sleep(10);
      }
    }
  };
}

export function endSessionOnFail(method) {
  return async function (...args) {
    try {
      return await method.apply(this, args);
    } catch (error) {
      if (isAbortError(error)) return;
      reportedOnce.value = true; // 세션을 끝내는 순간에만 켠다
      session.end();
    }
  };
}

export function ignoreOnFail(method) {
  return async function (...args) {
    try {
      return await method.apply(this, args);
    } catch {
      // 부가 기능: 조용히 넘어간다
    }
  };
}

export const api = {
  loadStep: endSessionOnFail(apiCall('다음 단계 조회', () => fakeFetch.request())),
  translate: ignoreOnFail(apiCall('번역', () => fakeFetch.request())),
};
