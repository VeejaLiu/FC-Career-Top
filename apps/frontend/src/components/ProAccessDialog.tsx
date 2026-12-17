import { deploymentGuide, feedbackEmail, proSupport } from '../../../shared/pro-support';
import { useId, useLayoutEffect, useRef } from 'react';
import { IconClose, IconFolderStroked, IconIdCard } from '@douyinfe/semi-icons';
import { Link } from 'react-router-dom';
import { currentLanguage, type Language } from '../common/language';
import './ProAccessDialog.css';

const liveCheckout = import.meta.env.VITE_PADDLE_LIVE_CHECKOUT_ENABLED === 'true';

type ProAccessCopy = {
  title: string;
  saves: string;
  savesDescription: string;
  photos: string;
  photosDescription: string;
  instructions: string;
  action: string;
  close: string;
};

const english: ProAccessCopy = {
  title: 'Get Pro',
  saves: "Multiple active saves",
  savesDescription: "Sync more than one career at the same time, across clubs and FC versions.",
  photos: "Real player photos",
  photosDescription: "See player faces across your squad when photos are available.",
  instructions: 'US$10 per year · Renews automatically',
  action: 'View subscription',
  close: 'Close',
};

const translations: Partial<Record<Language, ProAccessCopy>> = {
  zh: {
    title: '获取 Pro',
    saves: "多个活跃存档",
    savesDescription: "同时同步多个生涯，跨俱乐部和 FC 版本分别追踪。",
    photos: "真实球员头像",
    photosDescription: "球员照片可用时，在阵容中显示真实头像。",
    instructions: '每年 10 美元 · 自动续费',
    action: '查看订阅',
    close: '关闭',
  },
  'zh-TW': {
    title: '取得 Pro',
    saves: "多個啟用中的存檔",
    savesDescription: "同時同步多個生涯，分別追蹤不同球會和 FC 版本。",
    photos: "真實球員頭像",
    photosDescription: "球員照片可用時，在陣容中顯示真實頭像。",
    instructions: '每年 10 美元 · 自動續訂',
    action: '查看訂閱',
    close: '關閉',
  },
  es: {
    title: 'Consigue Pro',
    saves: "Varias partidas activas",
    savesDescription: "Sincroniza varias carreras a la vez, en distintos clubes y versiones de FC.",
    photos: "Fotos reales de jugadores",
    photosDescription: "Ve las caras de tu plantilla cuando haya fotos disponibles.",
    instructions: '10 USD al año · Renovación automática',
    action: 'Ver suscripción',
    close: 'Cerrar',
  },
  'pt-BR': {
    title: 'Obter Pro',
    saves: "Vários saves ativos",
    savesDescription: "Sincronize várias carreiras ao mesmo tempo, em clubes e versões do FC diferentes.",
    photos: "Fotos reais dos jogadores",
    photosDescription: "Veja os rostos do seu elenco quando houver fotos disponíveis.",
    instructions: 'US$ 10 por ano · Renovação automática',
    action: 'Ver assinatura',
    close: 'Fechar',
  },
  fr: {
    title: 'Obtenir Pro',
    saves: "Plusieurs sauvegardes actives",
    savesDescription: "Synchronisez plusieurs carrières à la fois, dans différents clubs et versions de FC.",
    photos: "Vraies photos des joueurs",
    photosDescription: "Retrouvez les visages de votre effectif quand les photos sont disponibles.",
    instructions: '10 USD par an · Renouvellement automatique',
    action: 'Voir l’abonnement',
    close: 'Fermer',
  },
  de: {
    title: 'Pro erhalten',
    saves: "Mehrere aktive Spielstände",
    savesDescription: "Synchronisiere mehrere Karrieren gleichzeitig, über Vereine und FC-Versionen hinweg.",
    photos: "Echte Spielerfotos",
    photosDescription: "Sieh die Gesichter deiner Spieler, sofern Fotos verfügbar sind.",
    instructions: '10 USD pro Jahr · Automatische Verlängerung',
    action: 'Abo ansehen',
    close: 'Schließen',
  },
  ja: {
    title: 'Pro を取得',
    saves: "複数のアクティブなセーブ",
    savesDescription: "クラブや FC のバージョンをまたいで、複数のキャリアを同時に同期できます。",
    photos: "選手の実際の写真",
    photosDescription: "写真がある選手は、チーム一覧に実際の顔写真が表示されます。",
    instructions: '年額10米ドル · 自動更新',
    action: 'サブスクリプションを見る',
    close: '閉じる',
  },
};

export function proAccessCopy() {
  return translations[currentLanguage()] ?? english;
}

export function ProSupportNote() {
  const note = proSupport(currentLanguage());
  return (
    <section className="pro-support-note">
      <h3>{note.title}</h3>
      <p>{note.story}</p>
      <p>{note.support}</p>
      {note.feedback && <p>{note.feedback}</p>}
      <div>
        <a href={deploymentGuide} target="_blank" rel="noopener noreferrer">{note.guide}</a>
        <a href={feedbackEmail}>{note.contact}</a>
      </div>
    </section>
  );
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
      aria-describedby={liveCheckout ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="pro-access-header">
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
      <ProSupportNote />
      {liveCheckout && (
        <footer className="pro-access-actions">
          <p id={descriptionId}>{copy.instructions}</p>
          <Link className="pro-access-checkout" to="/billing/checkout" onClick={onClose}>
            {copy.action}
          </Link>
        </footer>
      )}
    </dialog>
  );
}
