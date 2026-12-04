import { createContext, useContext, useEffect, useState } from 'react';
import { usePreferencesQuery, useFeatureFlags } from './queries.js';

export const stats = { dayLabelMounts: 0 };

const HomeBoardContext = createContext(null);
export const useHomeBoard = () => useContext(HomeBoardContext);

export function HomeBoardProvider({ children }) {
  const [selectedDate, setSelectedDate] = useState(() => new Date(2026, 0, 1));
  const preferences = usePreferencesQuery();

  // 렌더마다 새 객체 → 이 Context를 읽는 컴포넌트가 모두 다시 렌더됩니다.
  const value = { selectedDate, setSelectedDate, preferences };
  return <HomeBoardContext.Provider value={value}>{children}</HomeBoardContext.Provider>;
}

export function DayLabel({ date }) {
  const { showExtraMenu } = useFeatureFlags();
  useEffect(() => {
    stats.dayLabelMounts += 1;
  }, []);
  return (
    <span>
      {date.toDateString()}
      {showExtraMenu && ' ★'}
    </span>
  );
}

const shift = (d, days) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

// 문제 버전: 렌더 함수 안에서 컴포넌트를 정의합니다.
export function DateNavBroken() {
  const { selectedDate, setSelectedDate } = useHomeBoard();

  // 렌더할 때마다 새로운 함수 = 새로운 컴포넌트 타입
  const DateControls = () => (
    <div>
      <button onClick={() => setSelectedDate((d) => shift(d, -1))}>이전</button>
      <DayLabel date={selectedDate} />
      <button onClick={() => setSelectedDate((d) => shift(d, 1))}>다음</button>
    </div>
  );

  return <DateControls />;
}

// 수정 버전: 컴포넌트를 파일 최상위로 옮기고 값은 props로 넘깁니다.
function DateControls({ date, onPrev, onNext }) {
  return (
    <div>
      <button onClick={onPrev}>이전</button>
      <DayLabel date={date} />
      <button onClick={onNext}>다음</button>
    </div>
  );
}

export function DateNavFixed() {
  const { selectedDate, setSelectedDate } = useHomeBoard();
  return (
    <DateControls
      date={selectedDate}
      onPrev={() => setSelectedDate((d) => shift(d, -1))}
      onNext={() => setSelectedDate((d) => shift(d, 1))}
    />
  );
}
