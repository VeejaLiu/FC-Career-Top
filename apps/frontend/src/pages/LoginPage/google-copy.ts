import { extendedCopy } from '../../locales/extended-copy';
import { currentLanguage, type Language } from '../../common/language';

type GoogleCopy = Record<
  | 'existingEmail'
  | 'or'
  | 'loading'
  | 'unavailable'
  | 'retry'
  | 'failure'
  | 'googleOnly'
  | 'privacy'
  | 'terms',
  string
>;

const copies = {
  en: {
    existingEmail:
      'This email already has an account. Sign in with its original method, then connect Google in Settings.',
    or: 'or',
    loading: 'Loading Google sign-in…',
    unavailable: 'Google sign-in is unavailable. Please try again.',
    retry: 'Try again',
    failure: 'Sign-in failed. Please try again.',
    googleOnly: 'You sign in with Google. No password is required.',
    privacy: 'Privacy',
    terms: 'Terms',
  },
  zh: {
    existingEmail:
      '此邮箱已有账号，请先使用原方式登录，再到设置中连接 Google。',
    or: '或',
    loading: '正在加载 Google 登录…',
    unavailable: 'Google 登录暂时不可用，请重试。',
    retry: '重试',
    failure: '登录失败，请重试。',
    googleOnly: '您使用 Google 登录，无需密码。',
    privacy: '隐私政策',
    terms: '服务条款',
  },
  fr: {
    existingEmail:
      'Ce compte existe déjà. Connectez-vous avec la méthode habituelle, puis associez Google dans les paramètres.',
    or: 'ou',
    loading: 'Chargement de la connexion Google…',
    unavailable: 'La connexion Google est indisponible. Réessayez.',
    retry: 'Réessayer',
    failure: 'Échec de la connexion. Réessayez.',
    googleOnly: 'Vous vous connectez avec Google. Aucun mot de passe requis.',
    privacy: 'Confidentialité',
    terms: 'Conditions',
  },
  de: {
    existingEmail:
      'Dieses Konto besteht bereits. Melde dich wie bisher an und verbinde Google in den Einstellungen.',
    or: 'oder',
    loading: 'Google-Anmeldung wird geladen…',
    unavailable:
      'Google-Anmeldung ist nicht verfügbar. Bitte erneut versuchen.',
    retry: 'Erneut versuchen',
    failure: 'Anmeldung fehlgeschlagen. Bitte erneut versuchen.',
    googleOnly: 'Du meldest dich mit Google an. Kein Passwort erforderlich.',
    privacy: 'Datenschutz',
    terms: 'Bedingungen',
  },
  ja: {
    existingEmail:
      'このメールアドレスには既存のアカウントがあります。従来の方法でログインし、設定で Google と連携してください。',
    or: 'または',
    loading: 'Google ログインを読み込み中…',
    unavailable: 'Google ログインを利用できません。再試行してください。',
    retry: '再試行',
    failure: 'ログインに失敗しました。再試行してください。',
    googleOnly: 'Google でログインしています。パスワードは不要です。',
    privacy: 'プライバシー',
    terms: '利用規約',
  },
  'zh-TW': {
    existingEmail:
      '這個電子郵件地址已有帳號。請先用原本的方式登入，再於設定中連結 Google。',
    or: '或',
    loading: '正在載入 Google 登入…',
    unavailable: '目前無法使用 Google 登入，請重試。',
    retry: '重試',
    failure: '登入失敗，請重試。',
    googleOnly: '你使用 Google 登入，不需要密碼。',
    privacy: '隱私權政策',
    terms: '服務條款',
  },
  es: {
    existingEmail:
      'Ya existe una cuenta con este correo. Inicia sesión con tu método habitual y vincula Google en Ajustes.',
    or: 'o',
    loading: 'Cargando el inicio de sesión con Google…',
    unavailable:
      'El inicio de sesión con Google no está disponible. Inténtalo de nuevo.',
    retry: 'Volver a intentar',
    failure: 'No se pudo iniciar sesión. Inténtalo de nuevo.',
    googleOnly: 'Inicias sesión con Google. No necesitas contraseña.',
    privacy: 'Privacidad',
    terms: 'Condiciones',
  },
  'pt-BR': {
    existingEmail:
      'Já existe uma conta com este e-mail. Entre com seu método habitual e conecte o Google nas configurações.',
    or: 'ou',
    loading: 'Carregando o login com Google…',
    unavailable: 'O login com Google está indisponível. Tente novamente.',
    retry: 'Tentar novamente',
    failure: 'Não foi possível entrar. Tente novamente.',
    googleOnly: 'Você entra com o Google. Não precisa de senha.',
    privacy: 'Privacidade',
    terms: 'Termos',
  },
  it: {
    existingEmail:
      'Esiste già un account con questo indirizzo email. Accedi con il metodo abituale e collega Google nelle impostazioni.',
    or: 'oppure',
    loading: 'Caricamento dell’accesso con Google…',
    unavailable: 'L’accesso con Google non è disponibile. Riprova.',
    retry: 'Riprova',
    failure: 'Accesso non riuscito. Riprova.',
    googleOnly: 'Accedi con Google. Non serve una password.',
    privacy: 'Privacy',
    terms: 'Condizioni',
  },
  ko: {
    existingEmail:
      '이미 이 이메일로 가입된 계정이 있습니다. 기존 방법으로 로그인한 뒤 설정에서 Google 계정을 연결하세요.',
    or: '또는',
    loading: 'Google 로그인 불러오는 중…',
    unavailable: 'Google 로그인을 사용할 수 없습니다. 다시 시도하세요.',
    retry: '다시 시도',
    failure: '로그인하지 못했습니다. 다시 시도하세요.',
    googleOnly: 'Google로 로그인하므로 비밀번호가 필요하지 않습니다.',
    privacy: '개인정보처리방침',
    terms: '이용약관',
  },
} satisfies Partial<Record<Language, GoogleCopy>>;

export function googleCopy() {
  const language = currentLanguage();
  return extendedCopy(language)?.google ?? copies[language as keyof typeof copies];
}
