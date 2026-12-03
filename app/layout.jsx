import '../styles/globals.css'; // 전역 CSS를 먼저 import합니다 (안에서 base.css를 @import)
import Providers from '../components/Providers'; // 'use client' 컴포넌트

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
