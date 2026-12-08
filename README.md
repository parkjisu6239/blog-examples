# blog-examples

기술블로그([velog @parkjisu6239](https://velog.io/@parkjisu6239)) 글에 붙이는 재현 예제 모음입니다. 글마다 폴더 하나이고, 각 폴더는 따로 설치·실행합니다.

| 폴더 | 내용 | 글 |
|---|---|---|
| [`nextjs-css-order/`](./nextjs-css-order) | Next.js 14 App Router에서 운영 빌드에서만 CSS 로드 순서가 뒤집히는 현상 재현 | 개발에선 멀쩡한데 운영에서만 CSS가 깨진다: Next.js App Router의 CSS 로드 순서 |
| [`react-query-remount-loop/`](./react-query-remount-loop) | 렌더 안에서 만든 컴포넌트 + React Query `enabled` 전환으로 실패한 요청이 끝없이 반복되는 현상 재현 | 실패한 API 하나가 3초에 97번 호출된 이유: React Query enabled 전환과 렌더 안에서 만든 컴포넌트 |
| [`sentry-single-report/`](./sentry-single-report) | API 실패 한 번이 Sentry에 4건으로 쌓이던 구조와, 리포트를 한 곳으로 모아 1건이 되는 구조 비교(의존성 없음, `npm start`) | 중복 리포팅을 걷어냈더니 Sentry 에러가 44% 줄었다: 데코레이터와 핸들러가 같은 에러를 두 번 보낼 때 |

```bash
cd <폴더>
npm install
```
