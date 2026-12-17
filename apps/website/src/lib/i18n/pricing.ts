const en = {
  title: 'Get Pro',
  description: 'Pro costs US$10 per year and renews automatically. Sync multiple active careers and see available player photos. Free accounts can sync one active career. Cancel renewal through your Paddle receipt. Your save history is preserved.',
  action: 'Open the app to get Pro',
};

const copy = {
  en,
  'zh-CN': {
    title: '获取 Pro',
    description: 'Pro 每年 10 美元，自动续费。免费账号可同步一个活跃存档，Pro 可同步多个活跃存档，并显示可用的球员头像。可通过 Paddle 收据取消续费，降级后保留存档历史。',
    action: '打开应用获取 Pro',
  },
  es: {
    title: 'Consigue Pro',
    description: 'Pro cuesta 10 USD al año y se renueva automáticamente. Sincroniza varias carreras activas y ve las fotos disponibles. El plan gratuito admite una carrera activa. Cancela la renovación desde el recibo de Paddle. Conservas tu historial.',
    action: 'Abre la aplicación para conseguir Pro',
  },
  'pt-BR': {
    title: 'Obter Pro',
    description: 'O Pro custa US$ 10 por ano com renovação automática. Sincronize várias carreiras ativas e veja as fotos disponíveis. O plano gratuito permite uma carreira ativa. Cancele a renovação pelo recibo da Paddle. Seu histórico será mantido.',
    action: 'Abrir o aplicativo para obter Pro',
  },
} satisfies Record<string, typeof en>;

export function hasPricingLocale(locale: string): locale is keyof typeof copy {
  return Object.hasOwn(copy, locale);
}

export function pricingCopy(locale: string) {
  return hasPricingLocale(locale) ? copy[locale] : en;
}
