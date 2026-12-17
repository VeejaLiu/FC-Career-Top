export const deploymentGuide = 'https://github.com/VeejaLiu/FC-Career-Top/blob/master/docs/DEPLOYMENT.md';
export const feedbackEmail = 'mailto:support@fccareer.top?subject=FC%20Career%20Top%20feedback';

const messages = {
  en: {
    title: 'Why Pro?',
    story: 'FC Career Top is open source—you can self-host it anytime. Pro (US$10/year) helps cover server costs and ongoing work.',
    support: 'Useful bug reports or ideas may also earn a free year of Pro.',
    feedback: '',
    guide: 'Self-hosting guide', contact: 'Send feedback',
  },
  zh: {
    title: '关于 Pro',
    story: 'FC Career Top 完全开源，支持自部署。每年 10 美元的 Pro 用于分担服务器成本与持续维护。',
    support: '提交有帮助的反馈或建议，我们也会赠送一年 Pro。',
    feedback: '',
    guide: '自部署指南', contact: '提建议',
  },
  'zh-TW': {
    title: '為什麼我們推出了 Pro？',
    story: 'FC Career Top 是開源專案。你可以參考部署指南，請 AI 協助自行架設。推出 Pro 之前，專案沒有贊助，也沒有收入，伺服器和資料庫的費用一直由我們自己負擔。',
    support: '我們把 Pro 訂閱視為對專案的贊助。每年 10 美元，能幫我們分擔營運成本，讓我們有更多時間修正問題、改善功能。',
    feedback: '你也可以提供意見支持我們。告訴我們哪裡不好用、希望怎麼改。如果你的回饋有助於改善產品，我們可以贈送一年 Pro 表達感謝。',
    guide: '自行架設指南', contact: '提供意見',
  },
  es: {
    title: 'Por qué ofrecemos Pro',
    story: 'FC Career Top es de código abierto. Puedes instalarlo en tu servidor con ayuda de la IA. Antes de lanzar Pro no teníamos patrocinadores ni ingresos. Pagábamos de nuestro bolsillo los servidores y la base de datos.',
    support: 'Para nosotros, Pro es una forma de patrocinar el proyecto. Tus 10 USD al año nos ayudan a cubrir esos gastos y a seguir mejorando la aplicación.',
    feedback: '¿Qué cambiarías? Cuéntanos tu idea o describe un problema. Si tus comentarios nos ayudan a mejorar, podemos regalarte un año de Pro.',
    guide: 'Guía de instalación', contact: 'Enviar comentarios',
  },
  'pt-BR': {
    title: 'Por que criamos o Pro?',
    story: 'O FC Career Top tem código aberto. Você pode usar IA para instalar o app no seu servidor. Antes do Pro, não tínhamos patrocínio nem receita. Pagávamos os servidores e o banco de dados do próprio bolso.',
    support: 'Vemos a assinatura Pro como uma forma de patrocinar o projeto. Seus US$ 10 por ano ajudam a pagar essas contas e a melhorar o app.',
    feedback: 'Encontrou um problema ou tem uma sugestão? Se seu feedback nos ajudar a melhorar o produto, podemos agradecer com um ano grátis de Pro.',
    guide: 'Guia de instalação', contact: 'Enviar sugestão',
  },
  fr: {
    title: 'Pourquoi proposer Pro ?',
    story: 'FC Career Top est open source. Vous pouvez l’héberger vous-même avec l’aide de l’IA. Avant Pro, sans sponsor ni revenu, nous payions nous-mêmes les serveurs et la base de données.',
    support: 'Nous voyons Pro comme un soutien au projet. Vos 10 USD par an nous aident à couvrir ces frais et à améliorer l’application.',
    feedback: 'Un problème ou une idée ? Si vos retours nous aident à améliorer l’application, nous pouvons vous offrir un an de Pro en remerciement.',
    guide: 'Guide d’installation', contact: 'Donner votre avis',
  },
  de: {
    title: 'Warum gibt es Pro?',
    story: 'FC Career Top ist Open Source. Du kannst es mit KI-Hilfe selbst hosten. Vor Pro hatten wir weder Sponsoren noch Einnahmen und haben Server und Datenbank selbst bezahlt.',
    support: 'Mit Pro unterstützt du das Projekt. Deine 10 USD pro Jahr helfen uns, die laufenden Kosten zu decken und die App weiterzuentwickeln.',
    feedback: 'Hast du einen Fehler entdeckt oder eine Idee? Für hilfreiches Feedback können wir dir als Dank ein Jahr Pro schenken.',
    guide: 'Anleitung zum Selbsthosten', contact: 'Feedback senden',
  },
  ja: {
    title: 'Pro を始めた理由',
    story: 'FC Career Top はオープンソースです。AI の力を借りて自分のサーバーでも運用できます。Pro を始めるまではスポンサーも収入もなく、サーバーとデータベースの費用を自分たちで負担してきました。',
    support: 'Pro はプロジェクトを応援するためのサブスクリプションです。年額 10 米ドルのご支援が、運営費やアプリの改善に役立ちます。',
    feedback: '使いにくい点や改善案をお聞かせください。開発に役立つご意見には、お礼として Pro を 1 年間無料でご提供することがあります。',
    guide: '自分で運用する方法', contact: '意見を送る',
  },
};

export function proSupport(locale: string) {
  const key = locale === 'zh-CN' ? 'zh' : locale;
  return Object.prototype.hasOwnProperty.call(messages, key) ? messages[key as keyof typeof messages] : messages.en;
}
