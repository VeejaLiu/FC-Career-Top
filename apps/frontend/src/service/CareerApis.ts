import { BACKEND_URL } from '../constant';
import { getDefaultGameVersion, getToken } from '../common/common';
import type { PlayerTrend } from './PlayerApis';

export interface Career {
  id: number;
  name: string;
  game_version: number;
  is_legacy: number;
  is_archived: number;
  last_upload: string | null;
  last_game_date: string | null;
  player_count: number;
  script_version: string | null;
  editor_version: string | null;
  last_attempt: string | null;
  last_error: string | null;
}
export function careerUploadDate(career: Career): Date | null {
  const timestamp = career.last_upload?.replace(' ', 'T');
  if (!timestamp) return null;
  const date = new Date(/(?:Z|[+-]\d{2}:\d{2})$/i.test(timestamp) ? timestamp : timestamp + 'Z');
  return Number.isFinite(date.getTime()) ? date : null;
}
export interface HistoryPoint extends PlayerTrend {
  attributes: Record<string, number | string | null> | null;
}
export function selectedCareer(version: number) {
  return localStorage.getItem(`fct-career-${version}`);
}
export function careerQuery(version: number) {
  const id = selectedCareer(version);
  return id ? `&careerId=${encodeURIComponent(id)}` : '';
}
export function selectCareer(version: number, id: number) {
  const key = `fct-career-${version}`;
  if (localStorage.getItem(key) === String(id)) return;
  localStorage.setItem(key, String(id));
  window.dispatchEvent(new Event('fct-player-scope-changed'));
}
export async function careerRequest<T>(path = '', body?: unknown): Promise<T> {
  const version = await getDefaultGameVersion();
  const generation = localStorage.getItem('fct-session-generation');
  const response = await fetch(
    `${BACKEND_URL}/api/v1/careers${path}${path.includes('?') ? '&' : '?'}gameVersion=${version}`,
    {
      method: body === undefined ? 'GET' : 'POST',
      headers: { token: getToken() || '', 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    },
  );
  const result = await response.json();
  if (response.status === 401 && generation === localStorage.getItem('fct-session-generation')) window.dispatchEvent(new Event('fct-session-expired'));
  if (!response.ok) {
    throw Object.assign(new Error(result.message || 'Please try again'), { code: result.code });
  }
  return result;
}
export async function createCareer(name: string): Promise<void> {
  const career = await careerRequest<Career>('', { name });
  selectCareer(career.game_version, career.id);
  window.dispatchEvent(new Event('fct-careers-updated'));
}
export function chooseCareer(list: Career[], version?: number) {
  const active = list.filter((career) => !career.is_archived);
  const selected = version === undefined ? null : selectedCareer(version);
  return (
    active.find((career) => String(career.id) === selected) ||
    active.find((career) => career.is_legacy) ||
    active[0]
  );
}
export async function activeCareer(): Promise<Career> {
  const version = await getDefaultGameVersion();
  const list = await careerRequest<Career[]>();
  const current =
    chooseCareer(list, version) || list.find((c) => c.is_legacy) || list[0];
  if (!current) throw new Error('No career found');
  selectCareer(version, current.id);
  return current;
}
