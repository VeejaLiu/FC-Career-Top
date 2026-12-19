import {
  getColorByOverallRating,
  getColorByPositionType,
  getWorkRateText,
} from '../../common/player-helper.ts';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import {
  PLAYER_PRIMARY_POS_NAME,
  PLAYER_PRIMARY_POS_TYPE,
} from '../../constant/player.ts';
import { Space } from '@douyinfe/semi-ui';
import React, { useEffect, useState } from 'react';
import { getDefaultGameVersion } from '../../common/common.ts';
import './BasicInfoComponent.css';
import { StarIcon } from '../../common/icons.tsx';
import { PlayStylesComponent } from './PlayStylesComponent.tsx';
import { PlayerModel, PlayerProfile } from '../../service/PlayerApis.ts';

interface BasicInfoComponentProps {
  playerInfo: PlayerModel & {
    playStylesList: string[];
    playerProfile?: PlayerProfile | null;
  };
  localeData: any;
}

const BasicInfoComponent: React.FC<BasicInfoComponentProps> = ({
  playerInfo,
  localeData,
}) => {
  const [gameVersion, setGameVersion] = useState<number>(0);
  const heightInInches = Math.round(playerInfo.height / 2.54);
  const secondaryPositions = Array.from(
    new Set(
      [
        playerInfo.preferredposition2,
        playerInfo.preferredposition3,
        playerInfo.preferredposition4,
        playerInfo.preferredposition5,
        playerInfo.preferredposition6,
        playerInfo.preferredposition7,
      ]
        .filter((position) => position != null && Number(position) > 0)
        .map(Number)
        .filter(
          (position) => position !== Number(playerInfo.preferredposition1),
        ),
    ),
  );

  useEffect(() => {
    getDefaultGameVersion().then((version) => {
      setGameVersion(version);
    });
  }, []);

  return (
    <div className={'basic-info-container'}>
      <div className={'image-and-name'}>
        {/* Image */}
        <div className="w-32 h-32 m-auto">
          <PlayerAvatar
            playerID={playerInfo.player_id}
            name={playerInfo.player_name}
            size={128}
          />
        </div>
        {/* Name */}
        <h1>{playerInfo.player_name}</h1>
        {/* Position */}
        <div
          style={{
            color: getColorByPositionType(
              PLAYER_PRIMARY_POS_TYPE[playerInfo?.preferredposition1 || 0],
            ),
          }}
        >
          {playerInfo.preferredposition1 == null
            ? '—'
            : PLAYER_PRIMARY_POS_NAME[playerInfo.preferredposition1] || '—'}
        </div>
        {secondaryPositions.length > 0 && (
          <div className="text-sm opacity-75 mb-2">
            {secondaryPositions
              .map((position) => PLAYER_PRIMARY_POS_NAME[position])
              .filter(Boolean)
              .join(' · ')}
          </div>
        )}
        {/* Overall Rating -> Potential */}
        <Space className="font-medium tabular-nums">
          <span
            className="app-rating"
            style={{
              backgroundColor: getColorByOverallRating(playerInfo?.overallrating || 0),
            }}
          >
            {playerInfo?.overallrating ?? '—'}
          </span>
          {'→'}
          <span
            className="app-rating"
            style={{
              backgroundColor: getColorByOverallRating(playerInfo?.potential || 0),
            }}
          >
            {playerInfo?.potential ?? '—'}
          </span>
        </Space>
      </div>
      {/*Player ID*/}
      <div className="player-stat">
        <span className="stat-label">{localeData.BasicInfo.PlayerID}</span>
        <span className="stat-info-value">{playerInfo?.player_id}</span>
      </div>
      {/*Age*/}
      <div className="player-stat">
        <span className="stat-label">{localeData.BasicInfo.Age}</span>
        <span className="stat-info-value">{playerInfo?.age}</span>
      </div>
      {/*AcceleRATE	Controlled Explosive*/}
      {/*Skills*/}
      <div className="player-stat">
        <span className="stat-label">{localeData.BasicInfo.Skills}</span>
        <span className="stat-info-value flex">
          {/*{playerInfo?.skillmoves}*/}
          <span className={`font-bold`}>
            {playerInfo?.skillmoves == null ? '—' : playerInfo.skillmoves + 1}
          </span>
          <StarIcon classname={'app-rating-star'} />
        </span>
      </div>
      {/*Weak Foot*/}
      <div className="player-stat">
        <span className="stat-label">{localeData.BasicInfo.WeakFoot}:</span>
        <span className="stat-info-value flex">
          {/*{playerInfo?.weakfootabilitytypecode}*/}
          <span className={`font-bold`}>
            {playerInfo?.weakfootabilitytypecode ?? '—'}
          </span>
          <StarIcon classname="app-rating-star" />
        </span>
      </div>
      {/*Foot	Right*/}
      <div className="player-stat">
        <span className="stat-label">{localeData.BasicInfo.Foot}:</span>
        <span className="stat-info-value">
          {Number(playerInfo.preferredfoot) === 1
            ? 'Right'
            : Number(playerInfo.preferredfoot) === 2
              ? 'Left'
              : '—'}
        </span>
      </div>
      {/*Height	177cm | 5'10"*/}
      <div className="player-stat">
        <span className="stat-label">{localeData.BasicInfo.Height}:</span>
        <span className="stat-info-value">
          {playerInfo.height == null ? (
            '—'
          ) : (
            <>
              {playerInfo.height}cm | {Math.floor(heightInInches / 12)}'{' '}
              {heightInInches % 12}"
            </>
          )}
        </span>
      </div>
      {/*Weight	67*/}
      <div className="player-stat">
        <span className="stat-label">{localeData.BasicInfo.Weight}:</span>
        <span className="stat-info-value">
          {playerInfo.weight == null ? (
            '—'
          ) : (
            <>
              {playerInfo.weight}kg | {Math.floor(playerInfo.weight * 2.20462)}
              lbs
            </>
          )}
        </span>
      </div>
      {gameVersion === 24 && (
        <>
          {/*Att. WR	High*/}
          <div className="player-stat">
            <span className="stat-label">
              {localeData.BasicInfo.AttackingWorkRate}:
            </span>
            <span className="stat-info-value">
              {getWorkRateText(playerInfo?.attackingworkrate)}
            </span>
          </div>
          {/*Def. WR	High*/}
          <div className="player-stat">
            <span className="stat-label">
              {localeData.BasicInfo.DefensiveWorkRate}:
            </span>
            <span className="stat-info-value">
              {getWorkRateText(playerInfo?.defensiveworkrate)}
            </span>
          </div>
        </>
      )}
      {/* Play styles */}
      {playerInfo.playerProfile?.availability.playStyles !== false &&
        Boolean(playerInfo?.playStylesList?.length) && (
          <div className="w-full text-center p-1 rounded-xl mt-2">
            {playerInfo?.playStylesList?.map(
              (playStyle: string, index: number) => (
                <PlayStylesComponent playStyle={playStyle} key={index} />
              ),
            )}
          </div>
        )}
    </div>
  );
};

export default BasicInfoComponent;
