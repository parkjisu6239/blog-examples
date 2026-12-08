# sentry-single-report

API 요청 한 번의 실패가 Sentry에 여러 건으로 쌓이던 구조와, 리포트를 한 곳으로 모은 구조를 비교하는 재현 예제입니다.

글: [중복 리포팅을 걷어냈더니 Sentry 에러가 44% 줄었다: 데코레이터와 핸들러가 같은 에러를 두 번 보낼 때](https://velog.io/@parkjisu6239)

## 실행

의존성은 없습니다. Node 18 이상에서 바로 실행합니다.

```bash
cd sentry-single-report
npm start   # 또는 node src/run.js
```

## 무엇을 세나

실제 Sentry SDK 대신 전송된 이벤트를 배열에 모으는 가짜 `sentry`를 씁니다. `fakeFetch`는 항상 실패합니다. 브라우저의 `window` `unhandledrejection` 대신 Node의 `unhandledRejection`으로 전역 리스너를 흉내 냅니다.

| 파일 | 내용 |
|---|---|
| `src/before.js` | 수정 전. 래퍼 하나가 재시도·리포트(2건)·세션 종료를 하고, 실패를 삼킨 뒤 `undefined`를 돌려줌 |
| `src/v1-flag.js` | 1차 수정. "한 번만 보낸다" 플래그를 API가 실패하는 순간 켬 |
| `src/after.js` | 2차 수정. `apiCall`이 리포트 한 번 후 다시 던지고, `endSessionOnFail` / `ignoreOnFail`이 처리 |
| `src/shared.js` | 가짜 Sentry·fetch·세션·전역 리스너 |
| `src/run.js` | 네 가지 시나리오 실행과 셀프 체크 |

글에서는 TypeScript 메서드 데코레이터(`@ApiCall`, `@EndSessionOnFail`)로 설명했지만, 이 예제는 빌드 없이 돌리려고 같은 동작을 함수로 감쌌습니다. 재시도 간격은 1초 대신 10ms입니다.

## 예상 출력

```
[수정 전] 필수 API 한 번 실패
  Sentry 전송 4건 · fetch 2회 · 세션 종료 시도 2회
  1. message: [error] 예외 상황 로그
  2. message: [다음 단계 조회] API 호출 실패
  3. exception: TypeError: Cannot read properties of undefined (reading 'payload')
  4. message: [error] 예외 상황 로그

[수정 후] 필수 API 한 번 실패
  Sentry 전송 1건 · fetch 3회 · 세션 종료 시도 1회
  1. message: [다음 단계 조회] API 호출 실패

[1차 수정] 부가 API 실패 뒤 진짜 버그
  Sentry 전송 1건 · fetch 2회 · 세션 종료 시도 0회
  1. message: [번역] API 호출 실패

[2차 수정] 부가 API 실패 뒤 진짜 버그
  Sentry 전송 3건 · fetch 3회 · 세션 종료 시도 1회
  1. message: [번역] API 호출 실패
  2. exception: TypeError: 진짜 버그: 화면 상태가 없음
  3. message: [error] 예외 상황 로그

OK: 수정 전 4건 → 수정 후 1건
```

- 수정 전: 래퍼가 2건, 호출한 쪽에서 난 `TypeError`를 전역 리스너가 받아 2건을 더 보냅니다. 세션 종료도 두 번 시도합니다.
- 수정 후: `apiCall`만 1건을 보냅니다. 호출한 쪽에서 `TypeError`가 나지만, 세션 종료가 이미 시작돼 전역 리스너가 건너뜁니다.
- 1차 수정: 부가 기능 API(번역)의 실패가 플래그를 켜서, 그 뒤 진짜 버그는 전송되지 않습니다.
- 2차 수정: 플래그를 세션 종료 때만 켜므로 진짜 버그도 전송됩니다(전역 리스너가 보내는 2건은 이 예제의 리스너 구조 그대로입니다).
