import assert from 'node:assert/strict';
import { planAlarms } from './plan-alarms.mjs';

const rules = [
  { code: 'morning', hour: 8, minute: 0, weekend: false, intervalMin: 10, maxSnooze: 2 },
  { code: 'evening', hour: 19, minute: 30, weekend: false, intervalMin: 10, maxSnooze: 2 },
  { code: 'weekend', hour: 10, minute: 0, weekend: true, intervalMin: 10, maxSnooze: 2 },
];
const hm = (a) => new Date(a.time).toTimeString().slice(0, 5);

// 수요일 07:00 → 오늘 아침·저녁 두 개
const wed7 = new Date(2024, 0, 3, 7, 0);
assert.deepEqual(planAlarms(wed7, rules).map(hm), ['08:00', '19:30']);

// 수요일 08:05, 아침 알람을 한 번 무시 → 08:10 재알람(id 끝자리 1) + 저녁
const wed805 = new Date(2024, 0, 3, 8, 5);
const snoozed = planAlarms(wed805, rules, { snooze: { morning: 1 } });
assert.deepEqual(snoozed.map(hm), ['08:10', '19:30']);
assert.equal(snoozed[0].id % 10, 1);

// 재알람을 다 쓰면(3회째) 아침 알람은 더 맡기지 않는다
assert.deepEqual(planAlarms(wed805, rules, { snooze: { morning: 3 } }).map(hm), ['19:30']);

// 저녁 학습을 끝냈고 20:00이면 오늘 남은 게 없으니 내일 것만
const wed20 = new Date(2024, 0, 3, 20, 0);
assert.deepEqual(planAlarms(wed20, rules, { done: new Set(['evening']) }).map(hm), ['08:00', '19:30']);

// 금요일 20:00 → 다음 날은 토요일이므로 주말 알람
const fri20 = new Date(2024, 0, 5, 20, 0);
assert.deepEqual(planAlarms(fri20, rules).map((a) => a.code), ['weekend']);

console.log('수요일 07:00  :', planAlarms(wed7, rules).map(hm).join(', '));
console.log('아침 1회 무시 :', snoozed.map(hm).join(', '));
console.log('금요일 20:00  :', planAlarms(fri20, rules).map((a) => `${a.code} ${hm(a)}`).join(', '));
console.log('모든 확인 통과');
