export const playerPositionTypes = ['FOR', 'MID', 'DEF', 'GK'] as const;
export const playerPositionOptions = ['all', ...playerPositionTypes] as const;
export type PlayerPosition = (typeof playerPositionOptions)[number];

function normalizeSearch(value: string) {
  return value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

export function filterPlayers<T extends {
  playerName: string;
  playerID: number;
  positionType: string;
}>(players: readonly T[], search: string, position: PlayerPosition): T[] {
  const query = normalizeSearch(search);
  const id = /^#?[0-9]+$/.test(query) ? query.replace(/^#/, '') : '';
  return players.filter((player) => {
    if (position !== 'all' && player.positionType !== position) return false;
    return !query || normalizeSearch(player.playerName).includes(query) ||
      (id !== '' && String(player.playerID).includes(id));
  });
}
