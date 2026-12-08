import { sentry, fakeFetch, session, sleep, installGlobalListener } from './shared.js';
import * as before from './before.js';
import * as v1 from './v1-flag.js';
import * as after from './after.js';

// 호출하는 쪽: 응답이 온 줄 알고 바로 payload에 접근한다. await하지 않으므로 에러는 unhandledRejection이 된다.
const onStep = (api) => (async () => {
  const res = await api.loadStep();
  return res.payload.items;
})();

// 응답과 상관없는 진짜 버그
const realBug = () => (async () => { throw new TypeError('진짜 버그: 화면 상태가 없음'); })();

// fn은 프로미스를 돌려주지 않는다(호출하는 쪽이 await하지 않는 상황).
async function scenario(title, fn, skipIf) {
  sentry.reset(); fakeFetch.reset(); session.reset();
  const uninstall = installGlobalListener({ skipIf });
  await fn();
  await sleep(100);
  uninstall();
  console.log(`\n${title}`);
  console.log(`  Sentry 전송 ${sentry.events.length}건 · fetch ${fakeFetch.calls}회 · 세션 종료 시도 ${session.endCalls}회`);
  sentry.events.forEach((e, i) => console.log(`  ${i + 1}. ${e}`));
  return sentry.events.length;
}

const results = {};

results.before = await scenario('[수정 전] 필수 API 한 번 실패', () => { onStep(before.api); });

results.after = await scenario('[수정 후] 필수 API 한 번 실패', () => {
  after.reportedOnce.value = false;
  onStep(after.api);
}, () => after.reportedOnce.value);

results.v1Lost = await scenario('[1차 수정] 부가 API 실패 뒤 진짜 버그', async () => {
  v1.reportedOnce.value = false;
  await v1.api.translate();
  realBug();
}, () => v1.reportedOnce.value);

results.afterKept = await scenario('[2차 수정] 부가 API 실패 뒤 진짜 버그', async () => {
  after.reportedOnce.value = false;
  await after.api.translate();
  realBug();
}, () => after.reportedOnce.value);

// 셀프 체크
const assert = (cond, msg) => { if (!cond) { console.error(`\nFAIL: ${msg}`); process.exit(1); } };
assert(results.before === 4, '수정 전은 4건이어야 함');
assert(results.after === 1, '수정 후는 1건이어야 함');
assert(results.v1Lost === 1, '1차 수정은 진짜 버그를 놓쳐 1건이어야 함');
assert(results.afterKept === 3, '2차 수정은 부가 API 1건 + 진짜 버그 2건이어야 함');
console.log('\nOK: 수정 전 4건 → 수정 후 1건');
