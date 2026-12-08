import { useId, useLayoutEffect, useRef } from 'react';
import { Button } from '@douyinfe/semi-ui';
import { currentLanguage, type Language } from '../common/language';
import './ProAccessDialog.css';

const discordInvite = 'https://discord.gg/aKfWAtbJ8F';

type ProAccessCopy = {
  title: string;
  instructions: string;
  join: string;
  close: string;
};

const english: ProAccessCopy = {
  title: 'Get Pro',
  instructions: 'Join the FC Career Top Discord and ask the team to activate Pro for your account. It’s free to request access.',
  join: 'Join Discord',
  close: 'Close',
};

const translations: Partial<Record<Language, ProAccessCopy>> = {
  zh: {
    title: '获取 Pro',
    instructions: '加入 FC Career Top 的 Discord，联系团队为你的账号免费开通 Pro。',
    join: '加入 Discord',
    close: '关闭',
  },
  'zh-TW': {
    title: '取得 Pro',
    instructions: '加入 FC Career Top 的 Discord，聯絡團隊為你的帳號免費開通 Pro。',
    join: '加入 Discord',
    close: '關閉',
  },
  es: {
    title: 'Consigue Pro',
    instructions: 'Únete al Discord de FC Career Top y pide al equipo que active Pro gratis en tu cuenta.',
    join: 'Unirse a Discord',
    close: 'Cerrar',
  },
  'pt-BR': {
    title: 'Obter Pro',
    instructions: 'Entre no Discord do FC Career Top e peça à equipe para ativar o Pro gratuitamente na sua conta.',
    join: 'Entrar no Discord',
    close: 'Fechar',
  },
  fr: {
    title: 'Obtenir Pro',
    instructions: 'Rejoignez le Discord de FC Career Top et demandez à l’équipe d’activer Pro gratuitement sur votre compte.',
    join: 'Rejoindre Discord',
    close: 'Fermer',
  },
  de: {
    title: 'Pro erhalten',
    instructions: 'Tritt dem Discord von FC Career Top bei und bitte das Team, Pro kostenlos für dein Konto freizuschalten.',
    join: 'Discord beitreten',
    close: 'Schließen',
  },
  ja: {
    title: 'Pro を取得',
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
      <h2 id={titleId}>{copy.title}</h2>
      <p id={descriptionId}>{copy.instructions}</p>
      <div className="pro-access-actions">
        <Button htmlType="button" onClick={onClose}>{copy.close}</Button>
        <a
          className="pro-access-discord"
          href={discordInvite}
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.join}
        </a>
      </div>
    </dialog>
  );
}
