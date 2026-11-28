import { NavLink } from 'react-router-dom';
import { LocaleConsumer } from '@douyinfe/semi-ui';
import {
  preloadPlayerListPage,
  preloadPlayerTrendsPage,
} from '../../pages/player-route-loaders';

export function SquadNavigation() {
  return (
    <LocaleConsumer componentName="Navbar">
      {(locale: any) => (
        <nav className="squad-section-nav" aria-label={locale.PlayersList}>
          <NavLink to="/players" end onPointerEnter={preloadPlayerListPage} onFocus={preloadPlayerListPage}>
            {locale.PlayersList}
          </NavLink>
          <NavLink to="/players-trends" onPointerEnter={preloadPlayerTrendsPage} onFocus={preloadPlayerTrendsPage}>{locale.PlayersTrends}</NavLink>
        </nav>
      )}
    </LocaleConsumer>
  );
}
