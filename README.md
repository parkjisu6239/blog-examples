# blog-examples

기술블로그([velog @parkjisu6239](https://velog.io/@parkjisu6239)) 글에 붙이는 재현 예제 모음입니다. 글마다 폴더 하나이고, 각 폴더는 따로 설치·실행합니다.

| 폴더 | 내용 | 글 |
|---|---|---|
| [`nextjs-css-order/`](./nextjs-css-order) | Next.js 14 App Router에서 운영 빌드에서만 CSS 로드 순서가 뒤집히는 현상 재현 | 개발에선 멀쩡한데 운영에서만 CSS가 깨진다: Next.js App Router의 CSS 로드 순서 |
| [`react-query-remount-loop/`](./react-query-remount-loop) | 렌더 안에서 만든 컴포넌트 + React Query `enabled` 전환으로 실패한 요청이 끝없이 반복되는 현상 재현 | 실패한 API 하나가 3초에 97번 호출된 이유: React Query enabled 전환과 렌더 안에서 만든 컴포넌트 |
| [`sentry-single-report/`](./sentry-single-report) | API 실패 한 번이 Sentry에 4건으로 쌓이던 구조와, 리포트를 한 곳으로 모아 1건이 되는 구조 비교(의존성 없음, `npm start`) | 중복 리포팅을 걷어냈더니 Sentry 에러가 44% 줄었다: 데코레이터와 핸들러가 같은 에러를 두 번 보낼 때 |
| [`refresh-single-flight/`](./refresh-single-flight) | 만료 토큰으로 동시에 나간 요청 10개가 서버 측 갱신 10회가 되는 구조와, 요청 인터셉터의 갱신 게이트로 1회가 되는 구조 비교(의존성 없음, `npm start`) | 토큰 만료 순간 동시에 나간 요청 10개, 토큰 갱신은 한 번만: Axios 인터셉터로 만든 갱신 게이트 |
| [`ws-voice-pcm/`](./ws-voice-pcm) | 마이크 Float32 입력을 AudioWorklet에서 16kHz Int16 PCM으로 바꾸고 9600바이트(0.3초) 조각으로 자르는 변환 함수와 셀프 체크(의존성 없음, `npm start`) | socket.io 없이 순수 WebSocket으로 만든 AI 음성 채팅: 재연결, 핑퐁, AudioWorklet 16kHz PCM |
| [`storybook-static-assets/`](./storybook-static-assets) | 정적 빌드 속 루트 절대경로를 이미지 서버 주소·상대경로로 나누고, CORS가 필요한 CSS mask 이미지만 빌드에 싣는 치환 함수와 셀프 체크(의존성 없음, `npm start`) | 운영 중인 Next.js 서비스에 스토리북 붙이기: 정적 배포에서 이미지와 CSS mask가 사라질 때 |
| [`handwriting-llm-ocr/`](./handwriting-llm-ocr) | LLM이 낸 줄·조각 JSON을 고정 출력 규격(식은 글자, 분수·거듭제곱만 수식)으로 바꾸는 정규화 함수와, 완전 일치·CER·지어낸 낱말 비율을 세는 채점 스크립트(의존성 없음, `python3 normalize.py`) | 손글씨 수학 답안을 LLM으로 읽어 보기: Tesseract 50%에서 LLM 워크플로 프로토타입까지 |
| [`permission-reinstall-check/`](./permission-reinstall-check) | 런타임 권한은 허용인데 AppOps가 `ignore`인 상태를 찾는 판정, 하루 재설치 한도, 점검 중 버튼 잠금을 순수 함수로 옮긴 셀프 체크와 안드로이드·React 설명용 코드(의존성 없음, `npm start`) | 안드로이드 태블릿에서 권한 허용이 안 될 때: 웹뷰에서 앱 권한을 실시간 점검하고 재설치로 복구하기 |
| [`webview-alarm-planner/`](./webview-alarm-planner) | 웹이 "지금 앱에 맡길 알람"을 고르는 순수 함수(오늘 남은 것만, 없으면 다음 날, 재알람 회차·상한)와 셀프 체크(의존성 없음, `npm start`) | 웹이 안드로이드 알람 다루는 법: Flutter 웹뷰 브릿지와 OS 제약 |

```bash
cd <폴더>
npm install
```
