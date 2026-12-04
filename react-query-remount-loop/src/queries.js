import { useQuery } from '@tanstack/react-query';
import { fetchPreferences } from './fakeApi.js';
import { useAuthSession } from './useAuthSession.js';

export function usePreferencesQuery() {
  const { isLoggedIn } = useAuthSession();
  return useQuery({
    queryKey: ['preferences'],
    queryFn: fetchPreferences,
    enabled: isLoggedIn,
    staleTime: 2 * 60 * 1000,
  });
}

// 하위 컴포넌트가 같은 쿼리를 구독하는 훅
export function useFeatureFlags() {
  const { data } = usePreferencesQuery();
  return { showExtraMenu: data?.showExtraMenu ?? false };
}
