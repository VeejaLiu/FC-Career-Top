import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  careerHistoryHref,
  careerPeriod,
  historyInRange,
  historyLocation,
} from '../src/pages/CareerPage/navigation.ts';

test('opening growth history carries the same dates to demo and player detail', () => {
  for (const demo of [true, false]) {
    const url = new URL(
      careerHistoryHref(42, demo, { from: '2026-09-16', to: '2026-10-16' }),
      'https://example.test',
    );
    assert.equal(url.pathname, demo ? '/demo' : '/players-detail');
    assert.equal(url.searchParams.get(demo ? 'playerId' : 'id'), '42');
    assert.equal(url.searchParams.get('from'), '2026-09-16');
    assert.equal(url.searchParams.get('to'), '2026-10-16');
    assert.equal(
      demo ? url.hash : url.searchParams.get('view'),
      demo ? '#career-history' : 'history',
    );
  }
});

test('sparse history uses only actual dates inside the chosen range', () => {
  const points = ['2026-10-16', '2026-07-01', 'bad', '2026-09-25'].map(
    (inGameDate) => ({ inGameDate }),
  );
  assert.deepEqual(
    historyInRange(points, { from: '2026-09-16', to: '2026-10-16' }).map(
      (p) => p.inGameDate,
    ),
    ['2026-09-25', '2026-10-16'],
  );
  assert.equal(points[0].inGameDate, '2026-10-16');
  assert.deepEqual(
    historyInRange(points, { from: '2026-08-01', to: '2026-09-01' }),
    [],
  );
});

test('unbounded history and malformed URL ranges cannot invent data', () => {
  const points = ['2024-02-29', '2024-02-30', '2024-03-01'].map(
    (inGameDate) => ({ inGameDate }),
  );
  assert.equal(historyInRange(points).length, 2);
  assert.equal(
    historyInRange(points, { from: 'invalid', to: 'invalid' }).length,
    2,
  );
  assert.deepEqual(
    historyInRange(points, { from: '2024-03-01', to: '2024-02-29' }),
    [],
  );
});

test('only supported growth periods are restored from the URL', () => {
  assert.equal(careerPeriod('?period=season'), 'season');
  assert.equal(careerPeriod('?period=all'), 'all');
  assert.equal(careerPeriod('?period=invalid'), 'month');
  assert.equal(careerPeriod(''), 'month');
});

test('history selections keep the selected tab and player when changing dates', () => {
  const current = {
    pathname: '/demo',
    search: '?playerId=42&from=2026-09-25',
    hash: '#career-history',
  };
  const next = historyLocation(current, { to: '2026-10-16' });
  assert.equal(next.hash, '#career-history');
  assert.equal(new URLSearchParams(next.search).get('playerId'), '42');
  assert.equal(new URLSearchParams(next.search).get('from'), '2026-09-25');
  const cleared = historyLocation(next, { from: null, to: null });
  assert.equal(new URLSearchParams(cleared.search).get('playerId'), '42');
  assert.equal(new URLSearchParams(cleared.search).has('from'), false);
  assert.equal(cleared.hash, '#career-history');
});
