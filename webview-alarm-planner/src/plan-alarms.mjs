// 웹이 "오늘 앱에 맡길 알람"을 고르는 순수 함수.
// 앱(네이티브)은 이 결과를 받아 예약만 한다.

const isWeekend = (d) => d.getDay() === 0 || d.getDay() === 6;

const at = (day, hour, minute) => {
  const d = new Date(day);
  d.setHours(hour, minute, 0, 0);
  return d;
};

/**
 * @param {Date} now
 * @param {{ code: string, hour: number, minute: number, weekend: boolean,
 *           intervalMin: number, maxSnooze: number }[]} rules
 * @param {{ done?: Set<string>, snooze?: Record<string, number> }} state
 *   done: 오늘 이미 끝낸 일정, snooze: 일정별로 무시한 횟수
 * @returns {{ id: number, code: string, time: string }[]}
 */
export function planAlarms(now, rules, state = {}) {
  const done = state.done ?? new Set();
  const snooze = state.snooze ?? {};

  const forDay = (day, isToday) =>
    rules
      .filter((r) => r.weekend === isWeekend(day))
      .filter((r) => !(isToday && done.has(r.code)))
      .map((r) => {
        const count = isToday ? snooze[r.code] ?? 0 : 0;
        if (count > r.maxSnooze) return null; // 재알람을 다 썼다
        const fire = at(day, r.hour, r.minute);
        fire.setMinutes(fire.getMinutes() + count * r.intervalMin);
        // id = 일정 번호 * 10 + 재알람 회차. 같은 id로 다시 예약하면 덮어쓴다.
        return { id: (rules.indexOf(r) + 1) * 10 + count, code: r.code, time: fire.toISOString() };
      })
      .filter((a) => a && new Date(a.time) > now);

  // 오늘 남은 알람이 있으면 오늘 것만, 없으면 다음 날 것만 맡긴다.
  const today = forDay(now, true);
  if (today.length) return today;
  const next = new Date(now);
  next.setDate(next.getDate() + 1);
  return forDay(next, false);
}
