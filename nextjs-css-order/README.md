# nextjs-css-order

Next.js 14.2.35 App Router에서 "개발에서는 정상, 운영 빌드에서만 CSS 순서가 뒤집히는" 현상을 재현하는 최소 예제입니다.

## 구조

- `app/layout.jsx`: 전역 CSS(`styles/globals.css`)를 먼저 import하고, 그다음 클라이언트 컴포넌트 `Providers`를 import합니다.
- `styles/globals.css` → `@import url(./base.css)`: `.modal .close-btn { width: 56px }`
- `components/PromoModal.jsx`('use client') → `popup.css`: `.promo .close-btn { width: 36px }`
- `app/page.jsx`: 같은 `popup.css`를 한 번 더 import합니다(개발에서 문제가 가려지는 조건).

## 실행

```bash
npm install
npm run dev                       # 닫기 버튼 36px (정상으로 보임)
npm run build && npm run order    # 루트 레이아웃 CSS 순서: popup → base
npm run start                     # 닫기 버튼 56px (깨짐)
```

## 확인한 결과 (Chromium `getComputedStyle`)

| 조건 | 루트 레이아웃 CSS 순서 | 닫기 버튼 너비 |
|---|---|---|
| 모든 파일을 `app/` 안에 둠, `next build` | base → popup | 36px (재현 안 됨) |
| 이 예제 그대로, `next dev` | popup → base, `page.css`에 popup 한 번 더 | 36px |
| 이 예제 그대로, `next build` | popup → base | **56px** |
| 수정: `globals.css`에 `@import url(../components/popup.css)` 추가, 컴포넌트·페이지의 import 삭제 | base → popup | 36px (dev·build 모두) |

순서가 폴더 이름에 따라 바뀌는 이유는 Next.js가 클라이언트 엔트리를 만들 때 쓰는 정렬 비교 함수 때문입니다.
https://github.com/vercel/next.js/blob/v14.2.35/packages/next/src/build/webpack/plugins/flight-client-entry-plugin.ts#L739-L740
