import { gameDateTime } from '../../components/trend-data.ts';

export type DateRange = { from?: string | null; to?: string | null };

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
