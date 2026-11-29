const en = {
  title: 'Pricing',
  description: 'Sync one active FC Career Top save for free. The planned USD $10 annual subscription supports multiple active saves and displays player photos.',
  intro: 'FC Career Top tracks your squads and player development in EA FC Career Mode.',
  free: 'Free',
  freePrice: 'USD $0',
  freeFeatures: 'Sync one active career save. Player avatars use a generic placeholder.',
  annual: 'Annual subscription',
  annualPrice: 'USD $10 per year',
  annualFeatures: 'Sync multiple active career saves and see player photos where available. The subscription renews automatically each year until canceled.',
  availability: 'Paid subscriptions are not yet available for purchase.',
  history: 'Archiving a save stops its sync and keeps its history. If your subscription ends and your account returns to the free plan, you can still view your saved career history.',
  refund: 'Refund policy',
};

const copy = {
  en,
  'zh-CN': {
    title: '定价',
    description: '免费同步一个 FC Career Top 活跃生涯存档。拟推出的年订阅价格为 10 美元，支持多个活跃存档并显示球员照片。',
    intro: 'FC Career Top 帮你追踪 EA FC 生涯模式中的阵容和球员成长。',
    free: '免费版',
    freePrice: '0 美元',
    freeFeatures: '同步一个活跃生涯存档。球员头像使用通用占位图。',
    annual: '年度订阅',
    annualPrice: '每年 10 美元',
    annualFeatures: '同步多个活跃生涯存档，并在有照片时显示球员照片。订阅每年自动续订，直至取消。',
    availability: '付费订阅暂未开放购买。',
    history: '归档存档会停止同步，历史记录仍会保留。订阅结束、账号恢复免费版后，你仍可查看之前保存的生涯历史。',
    refund: '退款政策',
  },
  es: {
    title: 'Precios',
    description: 'Sincroniza gratis una partida activa de FC Career Top. La suscripción anual prevista de 10 USD permite sincronizar varias partidas activas y ver fotos de jugadores.',
    intro: 'FC Career Top te ayuda a seguir tus plantillas y la evolución de tus jugadores en el modo Carrera de EA FC.',
    free: 'Gratis',
    freePrice: '0 USD',
    freeFeatures: 'Sincroniza una partida activa del modo Carrera. Los avatares de los jugadores usan una imagen genérica.',
    annual: 'Suscripción anual',
    annualPrice: '10 USD al año',
    annualFeatures: 'Sincroniza varias partidas activas y consulta las fotos de los jugadores cuando estén disponibles. La suscripción se renueva automáticamente cada año hasta que la canceles.',
    availability: 'Las suscripciones de pago todavía no se pueden comprar.',
    history: 'Al archivar una partida se detiene la sincronización y se conserva su historial. Si tu suscripción termina y tu cuenta vuelve al plan gratuito, podrás seguir consultando el historial guardado.',
    refund: 'Política de reembolso',
  },
  'pt-BR': {
    title: 'Preços',
    description: 'Sincronize gratuitamente um jogo salvo ativo no FC Career Top. A assinatura anual prevista de US$ 10 permite sincronizar vários jogos salvos ativos e ver fotos dos jogadores.',
    intro: 'O FC Career Top ajuda você a acompanhar seus elencos e a evolução dos jogadores no Modo Carreira do EA FC.',
    free: 'Gratuito',
    freePrice: 'US$ 0',
    freeFeatures: 'Sincronize um jogo salvo ativo no Modo Carreira. Os avatares dos jogadores usam uma imagem genérica.',
    annual: 'Assinatura anual',
    annualPrice: 'US$ 10 por ano',
    annualFeatures: 'Sincronize vários jogos salvos ativos e veja fotos dos jogadores quando disponíveis. A assinatura é renovada automaticamente a cada ano até ser cancelada.',
    availability: 'As assinaturas pagas ainda não estão disponíveis para compra.',
    history: 'Ao arquivar um jogo salvo, a sincronização para e o histórico é preservado. Se a assinatura terminar e sua conta voltar ao plano gratuito, você ainda poderá consultar o histórico salvo.',
    refund: 'Política de reembolso',
  },
} satisfies Record<string, typeof en>;

export function hasPricingLocale(locale: string): locale is keyof typeof copy {
  return Object.hasOwn(copy, locale);
}

export function pricingCopy(locale: string) {
  return hasPricingLocale(locale) ? copy[locale] : en;
}
