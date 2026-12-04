import { useLayoutEffect, useState } from 'react';

// 로그인 세션을 비동기로 읽는 저장소(쿠키·스토리지를 읽는 역할을 흉내 냄)
export const sessionStore = {
  getSession: () => Promise.resolve({ userId: 'demo-user' }),
};

// 인스턴스마다 useState로 세션을 들고, 마운트 뒤 비동기로 채웁니다.
// 그래서 새로 마운트된 컴포넌트는 항상 isLoggedIn=false로 시작합니다.
export function useAuthSession() {
  const [session, setSession] = useState(null);

  useLayoutEffect(() => {
    let alive = true;
    sessionStore.getSession().then((s) => alive && setSession(s));
    return () => {
      alive = false;
    };
  }, []);

  return { isLoggedIn: session !== null };
}
