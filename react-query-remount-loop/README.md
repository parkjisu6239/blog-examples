# react-query-remount-loop

실패한 요청 하나가 화면에 머무는 동안 끝없이 반복되는 현상을 재현하는 최소 예제입니다. `retry: false`인데도 요청이 응답 시간마다 한 건씩 다시 나갑니다.

- React 18.3.1, `@tanstack/react-query` 5.66.0
- 테스트: Vitest 2 + jsdom. API는 20ms 뒤에 응답하는 가짜 함수입니다.

## 구조 (`src/`)

- `useAuthSession.js`: 인스턴스마다 `useState`로 세션을 들고, 마운트 뒤 `useLayoutEffect`에서 비동기로 채웁니다. 새로 마운트된 컴포넌트는 항상 `isLoggedIn = false`로 시작합니다.
- `queries.js`: `enabled: isLoggedIn`, `staleTime: 2분`인 사용자 설정 쿼리. Provider와 하위 컴포넌트(`useFeatureFlags`)가 같은 쿼리를 구독합니다.
- `HomeBoard.jsx`
  - `HomeBoardProvider`: 쿼리를 구독하고 Context value를 렌더마다 새 객체로 내려 줍니다.
  - `DateNavBroken`: 렌더 함수 안에서 `DateControls` 컴포넌트를 정의합니다(문제 버전).
  - `DateNavFixed`: `DateControls`를 파일 최상위로 옮겼습니다(수정 버전).
  - `DayLabel`: `useFeatureFlags`를 쓰고 마운트 횟수를 셉니다.
- `repro.test.jsx`: 네 가지 조건에서 3초 동안 요청 수와 `DayLabel` 마운트 횟수를 셉니다.

## 실행

```bash
npm install
npm test
```

## 재현 결과 (3초, 가짜 API 지연 20ms)

macOS, Node 24에서 두 번 돌린 결과입니다(두 번 모두 같았습니다).

| 조건 | 요청 수 | `DayLabel` 마운트 |
|---|---|---|
| 문제 구조 + 실패 응답 | 131 | 262 |
| 문제 구조 + 성공 응답 | 1 | 3 |
| 문제 구조 + 실패 응답 + `retryOnMount: false` | 133 | 266 |
| 수정 구조 + 실패 응답 | 1 | 1 |

반복 간격은 "가짜 API 지연 + 재렌더 비용"이라 요청 수는 기기와 환경에 따라 달라집니다. 실패 응답에서 끝없이 반복되고, `retryOnMount: false`로는 멈추지 않으며, 컴포넌트를 바깥으로 옮기면 1건으로 끝나는 것은 같습니다. 테스트도 정확한 숫자 대신 이 관계를 확인합니다.

## 왜 반복되나

1. 요청 실패 → 쿼리 `error` → Provider 재렌더 → `DateNavBroken` 재렌더
2. `DateControls`가 렌더마다 새 타입 → `DayLabel` 언마운트 후 재마운트(`enabled: false`로 시작)
3. 세션을 읽고 나면 `enabled: true`로 전환
4. 실패한 쿼리는 `data`가 없어 항상 stale → `enabled`가 켜지는 순간 다시 요청(`pending`) → 1번으로

`retryOnMount`는 마운트 시점의 재요청만 정합니다. 이 예제에서 요청은 마운트 직후의 `enabled` 전환에서 나가므로 효과가 없습니다.
