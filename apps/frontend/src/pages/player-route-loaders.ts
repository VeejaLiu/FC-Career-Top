export const loadPlayerListPage = () => import('./PlayerListPage/PlayerListPage');
export const loadPlayerTrendsPage = () => import('./PlayerTrendsPage/PlayerTrendsPage');

export function preloadPlayerListPage() {
  void loadPlayerListPage().catch(() => {});
}

export function preloadPlayerTrendsPage() {
  void loadPlayerTrendsPage().catch(() => {});
}
