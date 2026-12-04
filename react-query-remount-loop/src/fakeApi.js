// 사용자 설정 API를 흉내 낸 가짜 함수입니다. 20ms 뒤에 성공하거나 실패합니다.
export const api = { mode: 'fail', calls: 0 };

export function fetchPreferences() {
  api.calls += 1;
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (api.mode === 'fail') reject(new Error('GET /api/me/preferences 500'));
      else resolve({ showExtraMenu: true });
    }, 20);
  });
}
