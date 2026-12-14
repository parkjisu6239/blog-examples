# storybook-static-assets

정적 빌드한 스토리북을 **하위 경로**에 올릴 때, 번들 안의 루트 절대경로(`/assets/...`)를 바꾸는 예제입니다. 일반 이미지는 외부 이미지 서버로 보내고, CORS가 필요한 CSS `mask-image` 이미지와 폰트만 빌드 안 상대경로로 둡니다.

글: [운영 중인 Next.js 서비스에 스토리북 붙이기: 정적 배포에서 이미지와 CSS mask가 사라질 때](https://velog.io/@parkjisu6239)

## 실행

의존성은 없습니다. Node 18 이상에서 바로 실행합니다.

```bash
cd storybook-static-assets
npm start   # 또는 node src/run.js (셀프 체크)
```

실제 빌드 결과물에 쓸 때는 이렇게 실행합니다.

```bash
ASSET_ORIGIN=https://img.example.com node src/rewrite-assets.js storybook-static public
```

## 무엇을 바꾸나

| 번들 속 경로 | 바뀐 뒤 | 이유 |
|---|---|---|
| `mask…:` 선언 안의 `/assets/img/…` | `./assets/img/…` + 그 파일만 빌드에 복사 | mask 이미지는 CORS 요청으로 받아서, 허용 헤더가 없는 서버에서는 실패합니다 |
| 그 밖의 `/assets/img/…` | `ASSET_ORIGIN/assets/img/…` | 이미지는 빌드에 싣지 않습니다 |
| `/assets/fonts/…` | `./assets/fonts/…` | 폰트도 다른 출처면 CORS가 필요합니다 |

mask 선언을 먼저 바꾼 뒤 나머지 이미지를 바꿔야 mask 이미지까지 외부 서버로 가지 않습니다. 바꾸지 못한 절대경로가 남으면 예외를 던집니다.

| 파일 | 내용 |
|---|---|
| `src/rewrite-assets.js` | `rewrite(code, origin)` 치환 함수와 빌드 폴더 전체에 적용하는 `rewriteBuild()` |
| `src/run.js` | 예시 번들 문자열로 치환 결과를 출력하고 셀프 체크 |

## 예상 출력

```
.hero{background:url(https://img.example.com/assets/img/hero.png)}
.header{-webkit-mask-image:url("./assets/img/wave.svg");mask-image:url("./assets/img/wave.svg")}
@font-face{src:url(./assets/fonts/app.woff2)}
const icon = 'https://img.example.com/assets/img/icon.png';

OK: mask 1개만 빌드에 싣고, 나머지는 이미지 서버를 봅니다
```
