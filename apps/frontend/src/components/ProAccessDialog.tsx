import { useId, useLayoutEffect, useRef } from 'react';
import { IconArrowUpRight, IconClose, IconFolderStroked, IconIdCard } from '@douyinfe/semi-icons';
import { IconDiscord } from '../common/icons';
import { currentLanguage, type Language } from '../common/language';
import './ProAccessDialog.css';

const discordInvite = 'https://discord.gg/aKfWAtbJ8F';

type ProAccessCopy = {
  title: string;
  saves: string;
  savesDescription: string;
  photos: string;
  photosDescription: string;
  instructions: string;
  join: string;
  close: string;
};

const english: ProAccessCopy = {
  title: 'Get Pro',
  saves: "Multiple active saves",
  savesDescription: "Sync more than one career at the same time, across clubs and FC versions.",
  photos: "Real player photos",
  photosDescription: "See player faces across your squad when photos are available.",
  instructions: 'Join the FC Career Top Discord and ask the team to activate Pro for your account for free.',
  join: 'Join Discord',
  close: 'Close',
};

const translations: Partial<Record<Language, ProAccessCopy>> = {
  zh: {
    title: '获取 Pro',
    saves: "多个活跃存档",
    savesDescription: "同时同步多个生涯，跨俱乐部和 FC 版本分别追踪。",
    photos: "真实球员头像",
    photosDescription: "球员照片可用时，在阵容中显示真实头像。",
    instructions: '加入 FC Career Top 的 Discord，联系团队为你的账号免费开通 Pro。',
    join: '加入 Discord',
    close: '关闭',
  },
  'zh-TW': {
    title: '取得 Pro',
    saves: "多個啟用中的存檔",
    savesDescription: "同時同步多個生涯，分別追蹤不同球會和 FC 版本。",
    photos: "真實球員頭像",
    photosDescription: "球員照片可用時，在陣容中顯示真實頭像。",
    instructions: '加入 FC Career Top 的 Discord，聯絡團隊為你的帳號免費開通 Pro。',
    join: '加入 Discord',
    close: '關閉',
  },
  es: {
    title: 'Consigue Pro',
    saves: "Varias partidas activas",
    savesDescription: "Sincroniza varias carreras a la vez, en distintos clubes y versiones de FC.",
    photos: "Fotos reales de jugadores",
    photosDescription: "Ve las caras de tu plantilla cuando haya fotos disponibles.",
    instructions: 'Únete al Discord de FC Career Top y pide al equipo que active Pro gratis en tu cuenta.',
    join: 'Unirse a Discord',
    close: 'Cerrar',
  },
  'pt-BR': {
    title: 'Obter Pro',
    saves: "Vários saves ativos",
    savesDescription: "Sincronize várias carreiras ao mesmo tempo, em clubes e versões do FC diferentes.",
    photos: "Fotos reais dos jogadores",
    photosDescription: "Veja os rostos do seu elenco quando houver fotos disponíveis.",
    instructions: 'Entre no Discord do FC Career Top e peça à equipe para ativar o Pro gratuitamente na sua conta.',
    join: 'Entrar no Discord',
    close: 'Fechar',
  },
  fr: {
    title: 'Obtenir Pro',
    saves: "Plusieurs sauvegardes actives",
    savesDescription: "Synchronisez plusieurs carrières à la fois, dans différents clubs et versions de FC.",
    photos: "Vraies photos des joueurs",
    photosDescription: "Retrouvez les visages de votre effectif quand les photos sont disponibles.",
    instructions: 'Rejoignez le Discord de FC Career Top et demandez à l’équipe d’activer Pro gratuitement sur votre compte.',
    join: 'Rejoindre Discord',
    close: 'Fermer',
  },
  de: {
    title: 'Pro erhalten',
    saves: "Mehrere aktive Spielstände",
    savesDescription: "Synchronisiere mehrere Karrieren gleichzeitig, über Vereine und FC-Versionen hinweg.",
    photos: "Echte Spielerfotos",
    photosDescription: "Sieh die Gesichter deiner Spieler, sofern Fotos verfügbar sind.",
    instructions: 'Tritt dem Discord von FC Career Top bei und bitte das Team, Pro kostenlos für dein Konto freizuschalten.',
    join: 'Discord beitreten',
    close: 'Schließen',
  },
  ja: {
    title: 'Pro を取得',
    saves: "複数のアクティブなセーブ",
    savesDescription: "クラブや FC のバージョンをまたいで、複数のキャリアを同時に同期できます。",
    photos: "選手の実際の写真",
    photosDescription: "写真がある選手は、チーム一覧に実際の顔写真が表示されます。",
    instructions: 'FC Career Top の Discord に参加し、チームにアカウントへの無料 Pro 有効化を依頼してください。',
    join: 'Discord に参加',
    close: '閉じる',
  },
};

export function proAccessCopy() {
  return translations[currentLanguage()] ?? english;
}

export function ProAccessDialog({ onClose }: { onClose: () => void }) {
  const copy = proAccessCopy();
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="pro-access-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="pro-access-header">
        <div className="pro-access-pitch" aria-hidden="true" />
        <h2 id={titleId}>{copy.title}</h2>
        <button
          className="pro-access-close"
          type="button"
          onClick={onClose}
          aria-label={copy.close}
        >
          <IconClose aria-hidden="true" />
        </button>
      </header>
      <ul className="pro-access-benefits" role="list">
        <li>
          <span className="pro-access-benefit-icon" aria-hidden="true">
            <IconFolderStroked />
          </span>
          <div>
            <h3>{copy.saves}</h3>
            <p>{copy.savesDescription}</p>
          </div>
        </li>
        <li>
          <span className="pro-access-benefit-icon" aria-hidden="true">
            <IconIdCard />
          </span>
          <div>
            <h3>{copy.photos}</h3>
            <p>{copy.photosDescription}</p>
          </div>
        </li>
      </ul>
      <footer className="pro-access-actions">
        <p id={descriptionId}>{copy.instructions}</p>
        <a
          className="pro-access-discord"
          href={discordInvite}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span aria-hidden="true"><IconDiscord /></span>
          {copy.join}
          <IconArrowUpRight aria-hidden="true" className="pro-access-external" />
        </a>
      </footer>
    </dialog>
  );
}
