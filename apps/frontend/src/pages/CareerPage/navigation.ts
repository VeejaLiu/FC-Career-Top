import { gameDateTime } from '../../components/trend-data.ts';

export type DateRange = { from?: string | null; to?: string | null };
export type CareerPeriod = 'month' | 'season' | 'all';

export function historyLocation(
  location: { pathname: string; search: string; hash: string },
  changes: Record<string, string | null>,
) {
  const query = new URLSearchParams(location.search);
  for (const [key, value] of Object.entries(changes)) {
    if (value == null) query.delete(key);
    else query.set(key, value);
  }
  return {
    pathname: location.pathname,
    search: query.toString(),
    hash: location.hash,
  };
}

export function careerPeriod(search: string): CareerPeriod {
  const value = new URLSearchParams(search).get('period');
  return value === 'season' || value === 'all' ? value : 'month';
}

export function careerHistoryHref(
  playerId: number,
  demo: boolean,
  range: DateRange = {},
) {
  const query = new URLSearchParams({
    [demo ? 'playerId' : 'id']: String(playerId),
    ...(!demo && { view: 'history' }),
  });
  if (range.from && gameDateTime(range.from) != null)
    query.set('from', range.from);
  if (range.to && gameDateTime(range.to) != null) query.set('to', range.to);
  return `${demo ? '/demo' : '/players-detail'}?${query}${demo ? '#career-history' : ''}`;
}

export function historyInRange<T extends { inGameDate: string }>(
  history: T[],
  range: DateRange = {},
): T[] {
  const from = range.from ? gameDateTime(range.from) : null;
  const to = range.to ? gameDateTime(range.to) : null;
  return history
    .filter((point) => {
      const time = gameDateTime(point.inGameDate);
      return (
        time != null &&
        (from == null || time >= from) &&
        (to == null || time <= to)
      );
    })
    .sort((a, b) => a.inGameDate.localeCompare(b.inGameDate));
}
