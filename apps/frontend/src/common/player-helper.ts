import { getDefaultGameVersionFromLocalStorage } from './common.ts';
import playerPhotos from '../data/player-photos.json';

export function getColorByPositionType(positionType: string) {
  switch (positionType) {
    case 'FOR':
      return '#306eff';
    case 'MID':
      return '#268535';
    case 'DEF':
      return '#f7b702';
    case 'GK':
      return '#f87e0b';
  }
  return 'black';
}

export function getColorByPosition(position: string) {
  switch (position) {
    case 'GK':
      return getColorByPositionType('GK');
    case 'RB':
    case 'RWB':
    case 'CB':
    case 'LB':
    case 'LWB':
      return getColorByPositionType('DEF');
    case 'CDM':
    case 'CM':
    case 'CAM':
    case 'RM':
    case 'LM':
      return getColorByPositionType('MID');
    case 'RW':
    case 'LW':
    case 'CF':
    case 'ST':
      return getColorByPositionType('FOR');
  }
  return 'black';
}

export function getColorByOverallRating(overallRating: number) {
  if (overallRating <= 50) {
    // 40 < overallRating <= 50
    return '#e03131';
  } else if (overallRating <= 60) {
    // 50 < overallRating <= 60
    return '#fd7e14';
  } else if (overallRating <= 70) {
    // 60 < overallRating <= 70
    return '#fcc419';
  } else if (overallRating < 80) {
    // 70 < overallRating < 80
    return '#66a80f';
  } else {
    // 80 < overallRating
    return '#2b8a3e';
  }
}

export function getRankingColor(ranking: number): string {
  switch (ranking) {
    case 1:
      return 'linear-gradient(135deg, rgba(255, 215, 0, 1) 30%, rgba(255, 185, 0, 1) 70%)';
    case 2:
      return 'linear-gradient(135deg, rgba(192, 192, 192, 1) 30%, rgba(169, 169, 169, 1) 70%)';
    case 3:
      return 'linear-gradient(135deg, rgba(205, 127, 50, 1) 30%, rgba(184, 115, 51, 1) 70%)';
    case 4:
      return 'linear-gradient(135deg, rgba(0, 255, 0, 1) 30%, rgba(0, 200, 0, 1) 70%)';
    case 5:
      return 'linear-gradient(135deg, rgba(0, 0, 255, 1) 30%, rgba(0, 0, 200, 1) 70%)';
    case 6:
      return 'linear-gradient(135deg, rgba(255, 0, 0, 1) 30%, rgba(200, 0, 0, 1) 70%)';
    default:
      return 'linear-gradient(135deg, rgba(0, 0, 0, 0.5) 30%, rgba(100, 100, 100, 1) 70%)';
  }
}

export function getAvatarUrl(playerID: number | null | undefined): string {
  const gameVersion = getDefaultGameVersionFromLocalStorage();

  if (!playerID || !Number.isSafeInteger(playerID) || playerID <= 0 || !gameVersion) {
    return '';
  }
  const catalog: Record<string, number[]> = playerPhotos;
  // Only request imported photos for this exact game version. Missing players
  // use the local silhouette without broken requests or third-party tracking.
  return catalog[String(gameVersion)]?.includes(playerID)
    ? `/player-photos/${gameVersion}/${playerID}.webp`
    : '';
}

export function getWorkRateText(value: number | string | undefined) {
  switch (value) {
    case 0:
    case '0':
      return 'Low';
    case 1:
    case '1':
      return 'Medium';
    case 2:
    case '2':
      return 'High';
    default:
      return '—';
  }
}

export function getColorByDiff(diff: number) {
  switch (true) {
    case diff > 0:
      return '#13ad13';
    case diff < 0:
      return '#dc3545';
    default:
      return '#999';
  }
}
