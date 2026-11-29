import pilot from '../data/player-photos.json';

const photos = new Map<number, Map<number, string>>();
const listeners = new Set<() => void>();
let revision = 0;
let allowedSession: string | null | undefined;
export const playerPhotosAllowed = () =>
  allowedSession !== undefined && allowedSession === localStorage.getItem('fct-session-generation');

export function setPlayerPhotoAccess(generation: string | null, allowed: boolean) {
  const next = allowed ? generation : undefined;
  if (next === allowedSession) return;
  allowedSession = next;
  photos.clear();
  revision++;
  for (const listener of listeners) listener();
}

export const photoCatalogRevision = () => revision;
export const subscribePhotos = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export function updatePhotoCatalog(version: number, entries: unknown) {
  if (![24, 25, 26, 27].includes(version) || !Array.isArray(entries)) return;
  const known = photos.get(version) || new Map<number, string>();
  let changed = false;
  for (const entry of entries) {
    if (!entry || !Number.isSafeInteger(entry.playerID) || entry.playerID <= 0 || entry.playerID > 100_000_000 || !/^[a-f0-9]{64}$/.test(entry.revision)) continue;
    if (known.get(entry.playerID) !== entry.revision) {
      known.set(entry.playerID, entry.revision);
      changed = true;
    }
  }
  photos.set(version, known);
  if (changed) { revision++; for (const listener of listeners) listener(); }
}

export function playerPhotoUrl(version: number | undefined, id: number | null | undefined) {
  if (!version || !id || !Number.isSafeInteger(id) || id <= 0) return '';
  const hash = photos.get(version)?.get(id);
  if (hash) return `/api/v1/player/photo/${version}/${id}?v=${hash}`;
  return pilotPhotoUrl(version, id);
}

export function pilotPhotoUrl(version: number | undefined, id: number | null | undefined) {
  if (!version || !id || !Number.isSafeInteger(id) || id <= 0) return '';
  const fallback: Record<string, number[]> = pilot;
  return fallback[String(version)]?.includes(id) ? `/player-photos/${version}/${id}.webp` : '';
}

export function photoImageSource(remote: string, fallback: string, placeholder: string, failed: readonly string[]) {
  return [remote, fallback, placeholder].find(url => url && !failed.includes(url)) || placeholder;
}
