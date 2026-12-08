import { selectedCareer } from '../service/CareerApis';
import { useEffect } from 'react';
import {
  getDefaultGameVersionFromLocalStorage,
  removeToken,
} from '../common/common.ts';
import { getColorByDiff } from '../common/player-helper.ts';
import { PlayerAvatar } from './PlayerAvatar';
import { LocaleConsumer, Notification } from '@douyinfe/semi-ui';
import { StarIcon } from '../common/icons.tsx';

type NotificationLabels = {
  Overall: string;
  Potential: string;
  SkillMove: string;
  WeakFoot: string;
};

/**
 * Send notification when player overall rating updated
 * @param payload
 */
function overratingChangeNotification(
  payload: any,
  labels: NotificationLabels,
) {
  // {
  //     "playerID": 276839,
  //     "playerName": "Sebastiano Desplanches",
  //     "oldOverallrating": 1,
  //     "overallrating": 2,
  //     "oldPotential": 1,
  //     "potential": 2
  // }
  const {
    playerID,
    playerName,
    oldOverallrating,
    overallrating,
    oldPotential,
    potential,
  } = payload;
  Notification.open({
    content: (
      <div className="flex">
        {/* Avatar */}
        <div>
          <PlayerAvatar playerID={playerID} name="" size={80} />
        </div>

        {/* Notification */}
        <div className="ml-2">
          {/* Player name */}
          <div>
            <span className="font-bold"> {playerName}</span>
            <span className="text-gray-300 text-xs"> [ID: {playerID}]</span>
          </div>
          {/* Ovr / Pot */}
          <div className="flex mt-2 font-mono items-center">
            <div className="font-bold text-gray-400">{labels.Overall}</div>
            <div className="ml-4">{oldOverallrating}</div>
            <div className="w-10 text-center">{'→'}</div>
            <div
              style={{
                color: getColorByDiff(overallrating - oldOverallrating),
              }}
              className="font-bold text-xl"
            >
              {overallrating}
            </div>
          </div>
          <div className="flex mt-1 font-mono items-center">
            <div className="font-bold text-gray-400">{labels.Potential}</div>
            <div className="ml-4">{oldPotential}</div>
            <div className="w-10 text-center">{'→'}</div>
            <div
              style={{ color: getColorByDiff(potential - oldPotential) }}
              className="font-bold text-xl"
            >
              {potential}
            </div>
          </div>
        </div>
      </div>
    ),
    duration: 5,
  });
}

function skillMoveChangeNotification(
  payload: any,
  labels: NotificationLabels,
) {
  // {
  //     "playerID": 276839,
  //     "playerName": "Sebastiano Desplanches",
  //     "oldSkillMoves": 1,
  //     "skillmoves": 2
  // }
  const { playerID, playerName, oldSkillMoves, skillMoves } = payload;
  Notification.open({
    content: (
      <div className="flex">
        {/* Avatar */}
        <div>
          <PlayerAvatar playerID={playerID} name="" size={80} />
        </div>

        {/* Notification */}
        <div className="ml-2">
          {/* Player name */}
          <div>
            <span className="font-bold"> {playerName}</span>
            <span className="text-gray-300 text-xs"> [ID: {playerID}]</span>
          </div>
          {/* Ovr / Pot */}
          <div className="flex mt-2 font-mono items-center">
            <div className="font-bold text-gray-400">{labels.SkillMove}</div>
            <div className="ml-4">{oldSkillMoves}</div>
            <StarIcon classname={'text-yellow-400 h-4'} />
            <div className="w-10 text-center">{'→'}</div>
            <div
              style={{
                color: getColorByDiff(skillMoves - oldSkillMoves),
              }}
              className="font-bold text-xl"
            >
              {skillMoves}
            </div>
            <StarIcon classname={'text-yellow-400 h-8'} />
          </div>
        </div>
      </div>
    ),
    duration: 5,
  });
}

function weakFootChangeNotification(
  payload: any,
  labels: NotificationLabels,
) {
  // {
  //     "playerID": 276839,
  //     "playerName": "Sebastiano Desplanches",
  //     "oldWeakFootAbilityTypeCode": 1,
  //     "weakFootAbilityTypeCode": 2
  // }
  const {
    playerID,
    playerName,
    oldWeakFootAbilityTypeCode,
    weakFootAbilityTypeCode,
  } = payload;
  Notification.open({
    content: (
      <div className="flex">
        {/* Avatar */}
        <div>
          <PlayerAvatar playerID={playerID} name="" size={80} />
        </div>

        {/* Notification */}
        <div className="ml-2">
          {/* Player name */}
          <div>
            <span className="font-bold"> {playerName}</span>
            <span className="text-gray-300 text-xs"> [ID: {playerID}]</span>
          </div>
          {/* Ovr / Pot */}
          <div className="flex mt-2 font-mono items-center">
            <div className="font-bold text-gray-400">{labels.WeakFoot}</div>
            <div className="ml-4">{oldWeakFootAbilityTypeCode}</div>
            <StarIcon classname={'text-yellow-400 h-4'} />
            <div className="w-10 text-center">{'→'}</div>
            <div
              style={{
                color: getColorByDiff(
                  weakFootAbilityTypeCode - oldWeakFootAbilityTypeCode,
                ),
              }}
              className="font-bold text-xl"
            >
              {weakFootAbilityTypeCode}
            </div>
            <StarIcon classname={'text-yellow-400 h-8'} />
          </div>
        </div>
      </div>
    ),
    duration: 5,
  });
}

function NotificationConnection({ labels }: { labels: NotificationLabels }) {
  useEffect(() => {
    let stopped = false;
    let socket: WebSocket | undefined;
    let heartbeat: ReturnType<typeof setInterval> | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let delay = 1000;

    const connect = () => {
      const generation = localStorage.getItem('fct-session-generation');
      const address = `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/ws`;
      if (stopped) return;
      socket = new WebSocket(address);
      socket.onopen = () => {
        delay = 1000;
        heartbeat = setInterval(() => {
          if (socket?.readyState === WebSocket.OPEN) socket.send('ping');
        }, 30000);
      };
      socket.onmessage = (event) => {
        if (stopped) return;
        if (event.data === 'Session changed') {
          stopped = true;
          socket?.close(1000, 'Session changed');
          if (generation === localStorage.getItem('fct-session-generation')) { removeToken(); window.dispatchEvent(new Event('fct-session-expired')); }
          return;
        }
        if (event.data === 'pong' || event.data === 'Protocol accepted') return;
        try {
          const { type, payload } = JSON.parse(event.data);
          const version = getDefaultGameVersionFromLocalStorage();
          if (
            version &&
            payload.gameVersion &&
            Number(payload.gameVersion) !== version
          )
            return;
          if (
            version &&
            payload.careerId &&
            selectedCareer(version) &&
            String(payload.careerId) !== selectedCareer(version)
          )
            return;
          if (type === 'Snapshot.Saved')
            window.dispatchEvent(new Event('fct-snapshot-saved'));
          if (type === 'PlayerUpdate.Overall')
            overratingChangeNotification(payload, labels);
          else if (type === 'PlayerUpdate.SkillMove')
            skillMoveChangeNotification(payload, labels);
          else if (type === 'PlayerUpdate.WeakFoot')
            weakFootChangeNotification(payload, labels);
          window.dispatchEvent(new Event('fct-notifications-updated'));
        } catch {
          /* Ignore malformed or unrelated messages. */
        }
      };
      socket.onclose = (event) => {
        if (heartbeat) clearInterval(heartbeat);
        if (stopped) return;
        if (event.code === 1000 && event.reason === 'Session changed') {
          if (generation === localStorage.getItem('fct-session-generation')) { removeToken(); window.dispatchEvent(new Event('fct-session-expired')); }
          return;
        }
        retry = setTimeout(connect, delay);
        delay = Math.min(delay * 2, 10000);
      };
    };
    const pauseForPasswordChange = () => {
      stopped = true;
      if (retry) clearTimeout(retry);
      if (heartbeat) clearInterval(heartbeat);
      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onclose = null;
      }
      socket?.close(1000, 'Password change');
    };
    const resumeAfterPasswordChange = () => {
      stopped = false;
      delay = 1000;
      connect();
    };
    window.addEventListener(
      'fct-password-change-started',
      pauseForPasswordChange,
    );
    window.addEventListener(
      'fct-password-change-finished',
      resumeAfterPasswordChange,
    );
    connect();
    return () => {
      window.removeEventListener(
        'fct-password-change-started',
        pauseForPasswordChange,
      );
      window.removeEventListener(
        'fct-password-change-finished',
        resumeAfterPasswordChange,
      );
      stopped = true;
      if (retry) clearTimeout(retry);
      if (heartbeat) clearInterval(heartbeat);
      socket?.close(1000, 'Page closed');
    };
  }, [labels]);
  return null;
}

export function WebsocketNotification() {
  return (
    <LocaleConsumer componentName="NotificationItem">
      {(labels: NotificationLabels) => <NotificationConnection labels={labels} />}
    </LocaleConsumer>
  );
}
