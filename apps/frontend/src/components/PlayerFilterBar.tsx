import type { ReactNode } from 'react';
import { Input, LocaleConsumer } from '@douyinfe/semi-ui';
import { IconSearch } from '@douyinfe/semi-icons';
import {
  playerPositionOptions,
  type PlayerPosition,
} from '../common/player-filters';
import './PlayerFilterBar.css';

type FilterCopy = Record<PlayerPosition, string> & {
  search: string;
  searchPlaceholder: string;
  position: string;
  empty: string;
  compact: Record<Exclude<PlayerPosition, 'all'>, string>;
};

export function PlayerFilterBar({
  search,
  position,
  onSearch,
  onPosition,
  sort,
}: {
  search: string;
  position: PlayerPosition;
  onSearch: (value: string) => void;
  onPosition: (value: PlayerPosition) => void;
  sort?: ReactNode;
}) {
  return (
    <LocaleConsumer componentName="PlayerTrendsPage">
      {(locale: FilterCopy) => (
        <div className="player-filter-bar">
          <div className="player-filter-inputs">
            <Input
              className="player-filter-search"
              aria-label={locale.search}
              placeholder={locale.searchPlaceholder}
              prefix={<IconSearch />}
              value={search}
              onChange={onSearch}
              showClear
            />
            {sort}
          </div>
          <div className="player-position-filters" role="group" aria-label={locale.position}>
            {playerPositionOptions.map((option) => (
              <button
                key={option}
                type="button"
                className="player-position-filter"
                aria-pressed={position === option}
                aria-label={locale[option]}
                onClick={() => onPosition(option)}
              >
                <span className="player-position-icon" data-position={option} aria-hidden="true" />
                <span className="player-position-full">{locale[option]}</span>
                <span className="player-position-short" aria-hidden="true">
                  {option === 'all' ? locale.all : locale.compact[option]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </LocaleConsumer>
  );
}

export function PlayerFilterEmpty() {
  return (
    <LocaleConsumer componentName="PlayerTrendsPage">
      {(locale: FilterCopy) => (
        <p className="player-filter-empty" role="status">{locale.empty}</p>
      )}
    </LocaleConsumer>
  );
}
