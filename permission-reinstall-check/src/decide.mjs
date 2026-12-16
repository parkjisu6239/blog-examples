// 판정 규칙만 떼어 낸 순수 함수. 안드로이드 API 대신 상태 객체를 받습니다.
export const MAX_REINSTALLS_PER_DAY = 3;

const isStuck = (p) => p.granted && p.opMode === 'ignore';
const isHealthy = (perms) => perms.every((p) => p.granted && p.opMode !== 'ignore');

/** 앱 쪽: 재설치를 권할지 */
export function shouldOfferReinstall({ targetDevice, perms, regrant, reinstallsToday }) {
  if (!targetDevice) return false;
  if (isHealthy(perms)) return false;                 // 빠른 경로: SDK 호출 생략
  const after = regrant(perms);                        // 권한 다시 부여 요청
  if (!after.some(isStuck)) return false;              // 부여로 풀렸으면 재설치 불필요
  return reinstallsToday < MAX_REINSTALLS_PER_DAY;     // 무한 재설치 방지
}

/** 웹 쪽: 버튼 상태. result가 null이면 점검 중 */
export function buttonState(result) {
  if (result === null) return { disabled: true, label: 'spinner' };
  return { disabled: false, label: result ? '다시 설치하기' : '입장하기' };
}

// ---- 확인 ----
import assert from 'node:assert/strict';

const ok = { granted: true, opMode: 'foreground' };
const stuck = { granted: true, opMode: 'ignore' };
const off = { granted: false, opMode: 'foreground' };
let sdkCalls = 0;
const regrantFixes = (ps) => (sdkCalls++, ps.map((p) => (p.granted ? p : ok)));
const regrantNoop = (ps) => (sdkCalls++, ps);
const base = { targetDevice: true, reinstallsToday: 0, regrant: regrantFixes };

const cases = [
  ['정상이면 SDK를 부르지 않고 false', () => {
    sdkCalls = 0;
    assert.equal(shouldOfferReinstall({ ...base, perms: [ok, ok] }), false);
    assert.equal(sdkCalls, 0);
  }],
  ['꺼진 권한은 재부여로 풀려 false', () =>
    assert.equal(shouldOfferReinstall({ ...base, perms: [off, ok] }), false)],
  ['허용+ignore는 재부여로 안 풀려 true', () =>
    assert.equal(shouldOfferReinstall({ ...base, perms: [stuck, ok], regrant: regrantNoop }), true)],
  ['하루 한도를 넘으면 false', () =>
    assert.equal(shouldOfferReinstall({ ...base, perms: [stuck, ok], regrant: regrantNoop, reinstallsToday: 3 }), false)],
  ['대상 기기가 아니면 false', () =>
    assert.equal(shouldOfferReinstall({ ...base, targetDevice: false, perms: [stuck] }), false)],
  ['점검 중에는 버튼 잠금', () => assert.deepEqual(buttonState(null), { disabled: true, label: 'spinner' })],
  ['결과에 따라 문구', () => {
    assert.equal(buttonState(true).label, '다시 설치하기');
    assert.equal(buttonState(false).label, '입장하기');
  }],
];
for (const [name, fn] of cases) fn();
console.log(`${cases.length}개 경우 모두 통과`);
