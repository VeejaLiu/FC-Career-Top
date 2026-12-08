import type { SiteLocale } from './index';
import extension from './statistics-extension.json';

export type StatisticsMessages = {
  metadataTitle: string;
  metadataDescription: string;
  breadcrumb: string;
  title: string;
  description: string;
  last90Days: string;
  total: string;
  loading: string;
  countLoading: string;
  unavailable: string;
  date: string;
  newUsers: string;
};

export const statisticsMessages: Record<SiteLocale, StatisticsMessages> = {
  da: extension.da.statistics,
  hu: extension.hu.statistics,
  nl: extension.nl.statistics,
  nn: extension.nn.statistics,
  pl: extension.pl.statistics,
  'pt-PT': extension['pt-PT'].statistics,
  ru: extension.ru.statistics,
  sr: extension.sr.statistics,
  sv: extension.sv.statistics,
  tr: extension.tr.statistics,
  en: {
    metadataTitle: 'Public User Statistics',
    metadataDescription:
      'View FC Career Top total account registrations and daily new accounts over the last 90 days.',
    breadcrumb: 'User statistics',
    title: 'FC Career Top user statistics',
    description:
      'Public account registration counts. These figures describe registrations, rather than active players.',
    last90Days: 'New User Registrations (Last 90 Days)',
    total: 'Total Registrations (all time)',
    loading: 'Loading user statistics...',
    countLoading: 'Loading...',
    unavailable: 'User statistics are temporarily unavailable. Please try again later.',
    date: 'Date',
    newUsers: 'New Users',
  },
  'zh-CN': {
    metadataTitle: '公开用户统计',
    metadataDescription: '查看 FC Career Top 的累计注册账号数和最近 90 天每天的新增账号数。',
    breadcrumb: '用户统计',
    title: 'FC Career Top 用户统计',
    description: '此处公开的是账号注册数，活跃玩家人数另计。',
    last90Days: '新增账号注册数（最近 90 天）',
    total: '累计注册数',
    loading: '正在加载用户统计…',
    countLoading: '正在加载…',
    unavailable: '用户统计暂时无法显示，请稍后再试。',
    date: '日期',
    newUsers: '新增用户',
  },
  'zh-TW': {
    metadataTitle: '公開使用者統計',
    metadataDescription: '查看 FC Career Top 的累計註冊帳號數，以及最近 90 天每天新增的帳號數。',
    breadcrumb: '使用者統計',
    title: 'FC Career Top 使用者統計',
    description: '這裡公開的是帳號註冊數，活躍玩家人數另計。',
    last90Days: '新增帳號註冊數（最近 90 天）',
    total: '累計註冊數',
    loading: '正在載入使用者統計…',
    countLoading: '正在載入…',
    unavailable: '使用者統計暫時無法顯示，請稍後再試。',
    date: '日期',
    newUsers: '新增使用者',
  },
  es: {
    metadataTitle: 'Estadísticas públicas de usuarios',
    metadataDescription:
      'Consulta el total de registros en FC Career Top y las nuevas cuentas por día durante los últimos 90 días.',
    breadcrumb: 'Estadísticas de usuarios',
    title: 'Estadísticas de usuarios de FC Career Top',
    description:
      'Cifras públicas de registro de cuentas. Estas cifras corresponden a registros, no a jugadores activos.',
    last90Days: 'Nuevas cuentas registradas (últimos 90 días)',
    total: 'Total de cuentas registradas',
    loading: 'Cargando estadísticas de usuarios…',
    countLoading: 'Cargando…',
    unavailable:
      'Las estadísticas de usuarios no están disponibles temporalmente. Inténtalo de nuevo más tarde.',
    date: 'Fecha',
    newUsers: 'Nuevos usuarios',
  },
  'pt-BR': {
    metadataTitle: 'Estatísticas públicas de usuários',
    metadataDescription:
      'Veja o total de contas cadastradas no FC Career Top e os novos cadastros por dia nos últimos 90 dias.',
    breadcrumb: 'Estatísticas de usuários',
    title: 'Estatísticas de usuários do FC Career Top',
    description:
      'Números públicos de contas cadastradas. Os dados representam cadastros, não jogadores ativos.',
    last90Days: 'Novos cadastros (últimos 90 dias)',
    total: 'Total de cadastros desde o início',
    loading: 'Carregando estatísticas de usuários…',
    countLoading: 'Carregando…',
    unavailable:
      'As estatísticas de usuários estão temporariamente indisponíveis. Tente novamente mais tarde.',
    date: 'Data',
    newUsers: 'Novos usuários',
  },
  fr: {
    metadataTitle: 'Statistiques publiques des utilisateurs',
    metadataDescription:
      'Consultez le nombre total de comptes créés sur FC Career Top et les inscriptions quotidiennes des 90 derniers jours.',
    breadcrumb: 'Statistiques des utilisateurs',
    title: 'Statistiques des utilisateurs de FC Career Top',
    description:
      'Chiffres publics sur la création de comptes. Ces données portent sur les inscriptions et non sur les joueurs actifs.',
    last90Days: 'Nouvelles inscriptions (90 derniers jours)',
    total: 'Nombre total d’inscriptions depuis le lancement',
    loading: 'Chargement des statistiques des utilisateurs…',
    countLoading: 'Chargement…',
    unavailable:
      'Les statistiques des utilisateurs sont temporairement indisponibles. Réessayez plus tard.',
    date: 'Date',
    newUsers: 'Nouveaux utilisateurs',
  },
  de: {
    metadataTitle: 'Öffentliche Nutzerstatistik',
    metadataDescription:
      'Sieh dir alle Kontoregistrierungen bei FC Career Top und die täglichen Neuregistrierungen der letzten 90 Tage an.',
    breadcrumb: 'Nutzerstatistik',
    title: 'Nutzerstatistik von FC Career Top',
    description:
      'Öffentliche Zahlen zur Registrierung von Konten. Erfasst werden Registrierungen, keine aktiven Spieler.',
    last90Days: 'Neue Registrierungen (letzte 90 Tage)',
    total: 'Registrierungen insgesamt',
    loading: 'Nutzerstatistik wird geladen…',
    countLoading: 'Wird geladen…',
    unavailable:
      'Die Nutzerstatistik ist vorübergehend nicht verfügbar. Versuche es später noch einmal.',
    date: 'Datum',
    newUsers: 'Neue Nutzer',
  },
  it: {
    metadataTitle: 'Statistiche pubbliche degli utenti',
    metadataDescription:
      'Consulta il totale delle registrazioni su FC Career Top e i nuovi account giornalieri degli ultimi 90 giorni.',
    breadcrumb: 'Statistiche degli utenti',
    title: 'Statistiche degli utenti di FC Career Top',
    description:
      'Dati pubblici sulla registrazione degli account. Le cifre riguardano le registrazioni, non i giocatori attivi.',
    last90Days: 'Nuove registrazioni (ultimi 90 giorni)',
    total: 'Registrazioni totali dall’inizio',
    loading: 'Caricamento delle statistiche degli utenti…',
    countLoading: 'Caricamento…',
    unavailable:
      'Le statistiche degli utenti sono temporaneamente indisponibili. Riprova più tardi.',
    date: 'Data',
    newUsers: 'Nuovi utenti',
  },
  ja: {
    metadataTitle: '公開ユーザー統計',
    metadataDescription: 'FC Career Top の累計アカウント登録数と、過去90日間の日別新規登録数を確認できます。',
    breadcrumb: 'ユーザー統計',
    title: 'FC Career Top のユーザー統計',
    description: 'アカウント登録数を公開しています。この数値は登録件数で、アクティブなプレイヤー数とは異なります。',
    last90Days: '新規アカウント登録数（過去90日間）',
    total: '累計登録数',
    loading: 'ユーザー統計を読み込んでいます…',
    countLoading: '読み込み中…',
    unavailable: '現在、ユーザー統計を表示できません。時間をおいて再度お試しください。',
    date: '日付',
    newUsers: '新規ユーザー',
  },
  ko: {
    metadataTitle: '공개 사용자 통계',
    metadataDescription: 'FC Career Top의 전체 계정 가입 수와 최근 90일간의 일별 신규 가입 수를 확인하세요.',
    breadcrumb: '사용자 통계',
    title: 'FC Career Top 사용자 통계',
    description: '공개 계정 가입 수입니다. 이 수치는 가입 건수를 나타내며 활성 플레이어 수와는 다릅니다.',
    last90Days: '신규 계정 가입 수(최근 90일)',
    total: '누적 가입 수',
    loading: '사용자 통계를 불러오는 중…',
    countLoading: '불러오는 중…',
    unavailable: '현재 사용자 통계를 표시할 수 없습니다. 잠시 후 다시 시도해 주세요.',
    date: '날짜',
    newUsers: '신규 사용자',
  },
};

type NotFoundMessages = {
  title: string;
  metadataDescription: string;
  description: string;
  home: string;
  guide: string;
};

export const notFoundMessages: Record<SiteLocale, NotFoundMessages> = {
  da: extension.da.notFound,
  hu: extension.hu.notFound,
  nl: extension.nl.notFound,
  nn: extension.nn.notFound,
  pl: extension.pl.notFound,
  'pt-PT': extension['pt-PT'].notFound,
  ru: extension.ru.notFound,
  sr: extension.sr.notFound,
  sv: extension.sv.notFound,
  tr: extension.tr.notFound,
  en: {
    title: 'Page Not Found',
    metadataDescription:
      'This page could not be found. Explore FC Career Top or read the player tracking setup guide.',
    description: 'This address does not match an FC Career Top page.',
    home: 'Return to the homepage',
    guide: 'Read the setup guide',
  },
  'zh-CN': {
    title: '找不到页面',
    metadataDescription: '找不到此页面。你可以返回 FC Career Top 首页或查看球员追踪安装指南。',
    description: 'FC Career Top 没有与此地址对应的页面。',
    home: '返回首页',
    guide: '查看安装指南',
  },
  'zh-TW': {
    title: '找不到頁面',
    metadataDescription: '找不到此頁面。你可以返回 FC Career Top 首頁或查看球員追蹤設定指南。',
    description: 'FC Career Top 沒有與此網址對應的頁面。',
    home: '返回首頁',
    guide: '查看設定指南',
  },
  es: {
    title: 'Página no encontrada',
    metadataDescription:
      'No hemos encontrado esta página. Explora FC Career Top o consulta la guía de configuración del seguimiento de jugadores.',
    description: 'Esta dirección no corresponde a ninguna página de FC Career Top.',
    home: 'Volver a la página de inicio',
    guide: 'Leer la guía de configuración',
  },
  'pt-BR': {
    title: 'Página não encontrada',
    metadataDescription:
      'Não encontramos esta página. Explore o FC Career Top ou leia o guia de configuração do acompanhamento de jogadores.',
    description: 'Este endereço não corresponde a uma página do FC Career Top.',
    home: 'Voltar à página inicial',
    guide: 'Ler o guia de configuração',
  },
  fr: {
    title: 'Page introuvable',
    metadataDescription:
      'Cette page est introuvable. Explorez FC Career Top ou consultez le guide de configuration du suivi des joueurs.',
    description: 'Cette adresse ne correspond à aucune page de FC Career Top.',
    home: 'Revenir à l’accueil',
    guide: 'Lire le guide de configuration',
  },
  de: {
    title: 'Seite nicht gefunden',
    metadataDescription:
      'Diese Seite wurde nicht gefunden. Entdecke FC Career Top oder lies die Einrichtungsanleitung zur Spielerbeobachtung.',
    description: 'Unter dieser Adresse gibt es keine Seite von FC Career Top.',
    home: 'Zur Startseite',
    guide: 'Einrichtungsanleitung lesen',
  },
  it: {
    title: 'Pagina non trovata',
    metadataDescription:
      'Impossibile trovare questa pagina. Esplora FC Career Top o consulta la guida per configurare il monitoraggio dei giocatori.',
    description: 'Questo indirizzo non corrisponde a una pagina di FC Career Top.',
    home: 'Torna alla pagina iniziale',
    guide: 'Leggi la guida di configurazione',
  },
  ja: {
    title: 'ページが見つかりません',
    metadataDescription: 'このページは見つかりませんでした。FC Career Top のトップページまたは選手の追跡設定ガイドをご覧ください。',
    description: 'このアドレスに対応する FC Career Top のページはありません。',
    home: 'トップページに戻る',
    guide: '設定ガイドを読む',
  },
  ko: {
    title: '페이지를 찾을 수 없습니다',
    metadataDescription: '이 페이지를 찾을 수 없습니다. FC Career Top을 둘러보거나 선수 추적 설정 가이드를 읽어 보세요.',
    description: '이 주소에 해당하는 FC Career Top 페이지가 없습니다.',
    home: '홈페이지로 돌아가기',
    guide: '설정 가이드 읽기',
  },
};
