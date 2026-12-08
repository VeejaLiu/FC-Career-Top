const en = {
  title: 'Get Pro',
  description: 'Join the FC Career Top Discord and ask the team to activate Pro for your account for free.',
  action: 'Open the app to get Pro',
};

const copy = {
  en,
  'zh-CN': {
    title: '获取 Pro',
    description: '加入 FC Career Top 的 Discord，联系团队为你的账号免费开通 Pro。',
    action: '打开应用获取 Pro',
  },
  es: {
    title: 'Consigue Pro',
    description: 'Únete al Discord de FC Career Top y pide al equipo que active Pro gratis en tu cuenta.',
    action: 'Abre la aplicación para conseguir Pro',
  },
  'pt-BR': {
    title: 'Obter Pro',
    description: 'Entre no Discord do FC Career Top e peça à equipe para ativar o Pro gratuitamente na sua conta.',
    action: 'Abrir o aplicativo para obter Pro',
  },
} satisfies Record<string, typeof en>;

export function hasPricingLocale(locale: string): locale is keyof typeof copy {
  return Object.hasOwn(copy, locale);
}

export function pricingCopy(locale: string) {
  return hasPricingLocale(locale) ? copy[locale] : en;
}
