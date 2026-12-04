// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { api } from './fakeApi.js';
import { DateNavBroken, DateNavFixed, HomeBoardProvider, stats } from './HomeBoard.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = false;
const DURATION = 3000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let root;

async function run({ Nav, mode, queryDefaults = {} }) {
  api.mode = mode;
  api.calls = 0;
  stats.dayLabelMounts = 0;
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false, ...queryDefaults } },
  });
  const el = document.createElement('div');
  root = createRoot(el);
  root.render(
    <QueryClientProvider client={client}>
      <HomeBoardProvider>
        <Nav />
      </HomeBoardProvider>
    </QueryClientProvider>,
  );
  await sleep(DURATION);
  return { requests: api.calls, dayLabelMounts: stats.dayLabelMounts };
}

afterEach(() => root?.unmount());

test('문제 구조 + 실패 응답: 요청이 끝없이 반복된다', async () => {
  const r = await run({ Nav: DateNavBroken, mode: 'fail' });
  console.log('broken / fail          ', r);
  expect(r.requests).toBeGreaterThan(10);
});

test('문제 구조 + 성공 응답: 1건', async () => {
  const r = await run({ Nav: DateNavBroken, mode: 'ok' });
  console.log('broken / ok            ', r);
  expect(r.requests).toBe(1);
});

test('문제 구조 + retryOnMount:false: 여전히 반복된다', async () => {
  const r = await run({ Nav: DateNavBroken, mode: 'fail', queryDefaults: { retryOnMount: false } });
  console.log('broken / retryOnMount  ', r);
  expect(r.requests).toBeGreaterThan(10);
});

test('수정 구조 + 실패 응답: 1건', async () => {
  const r = await run({ Nav: DateNavFixed, mode: 'fail' });
  console.log('fixed / fail           ', r);
  expect(r.requests).toBe(1);
});
