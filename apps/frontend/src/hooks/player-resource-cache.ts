type Entry = {
  data?: unknown;
  error?: boolean;
  updatedAt: number;
  pending?: Promise<void>;
};

const maxEntries = 80;
const freshFor = 60_000;

export function createPlayerResourceCache(onChange: () => void) {
  const entries = new Map<string, Entry>();

  function load<T>(key: string, loader: () => Promise<T>, force = false) {
    const previous = entries.get(key);
    if (previous?.pending) return previous.pending;
    if (!force && previous?.updatedAt && Date.now() - previous.updatedAt < freshFor)
      return Promise.resolve();

    const entry: Entry = { data: previous?.data, updatedAt: previous?.updatedAt ?? 0 };
    const pending = Promise.resolve().then(loader).then(
      (data) => {
        if (entries.get(key) !== entry) return;
        entries.set(key, { data, updatedAt: Date.now() });
        onChange();
      },
      () => {
        if (entries.get(key) !== entry) return;
        entries.set(key, { data: entry.data, updatedAt: 0, error: true });
        onChange();
      },
    );
    entry.pending = pending;
    entries.delete(key);
    entries.set(key, entry);
    if (entries.size > maxEntries) {
      const oldest = entries.keys().next().value;
      if (oldest !== undefined) entries.delete(oldest);
    }
    onChange();
    return pending;
  }

  return {
    get: (key: string) => entries.get(key),
    load,
    invalidate() {
      for (const [key, entry] of entries) {
        entries.set(key, { data: entry.data, updatedAt: 0 });
      }
      onChange();
    },
    clear() {
      entries.clear();
      onChange();
    },
  };
}
