// The landing page in Brazilian Portuguese: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromePtBr: ChromeStrings = {
  homeTitle: 'Free Planning Poker online | Sem cadastro',
  navLabel: 'Navegação principal',
  footerLabel: 'Rodapé',
  draftLine: 'Rascunho: esta página ainda não foi publicada.',
  menuLabel: 'Menu',
  theme: {
    group: 'Esquema de cores',
    options: {
      light: 'Claro',
      dark: 'Escuro',
      auto: 'Sistema',
    },
  },
  start: {
    text: 'Começar a estimar',
    href: '/room/new',
  },
  pages: {
    guide: {
      text: 'Guia',
      href: '/guide',
    },
    docs: {
      text: 'Documentação',
      href: '/docs',
    },
    analytics: {
      text: 'Analytics',
      href: '/analytics',
    },
    roadmap: {
      text: 'Roadmap',
      href: '/roadmap',
    },
    selfHosting: {
      text: 'Hospedagem própria',
      href: '/self-hosting',
    },
    contact: {
      text: 'Contato',
      href: '/contact',
    },
    about: {
      text: 'Sobre',
      href: '/about',
    },
    privacy: {
      text: 'Privacidade',
      href: '/privacy',
    },
    imprint: {
      text: 'Informações legais',
      href: '/imprint',
    },
  },
  repository: {
    text: 'GitHub',
    href: 'https://github.com/jkrumm/free-planning-poker',
  },
  donation: {
    text: 'Doar',
  },
  footerColumns: {
    product: 'Produto',
    project: 'Projeto',
    legal: 'Jurídico',
  },
  blog: {
    text: 'Blog',
    href: '/blog',
  },
  releases: {
    text: 'Versões',
    href: 'https://github.com/jkrumm/free-planning-poker/releases',
  },
  license: {
    text: 'AGPLv3',
    href: '/imprint#license',
  },
  credit: 'Criado por Johannes Krumm',
  backToTop: 'Voltar ao topo',
  vs: {
    indexTitle: 'Comparações',
    href: '/vs',
  },
}

export const landingPtBr: LandingWords = {
  description:
    'Planning poker grátis para times ágeis: abra uma sala, compartilhe o link, vote em segredo e revele tudo junto. Sem conta, sem limite de rodadas, código aberto.',
  motion: { pause: 'Pausar movimento', play: 'Retomar movimento' },
  hero: {
    title: 'Free Planning Poker',
    text: 'Estime story points com seu time em segundos. Sem cadastro, sem anúncios, código aberto.',
    hint: 'Escolha uma carta abaixo e jogue uma rodada com três colegas.',
  },
  game: {
    topicOf: 'Tópico {no} de {count}',
    pick: 'Escolha sua carta para jogar a rodada.',
    agreed: 'Essa é uma rodada completa.',
    agreedNext: 'Seu time joga nesta mesma mesa, em qualquer navegador.',
    near: 'Quase de acordo.',
    nearNext: 'Decida por uma carta ou vote de novo.',
    split: 'Ainda sem acordo.',
    splitNext: 'A carta mais baixa e a mais alta explicam primeiro, e depois todos votam de novo.',
    noEstimate: 'Sem estimativa nesta rodada.',
    talkNext: 'Conversem e votem de novo.',
    start: { text: 'Começar uma mesa de verdade', href: chromePtBr.start.href },
    skip: 'Pular a rodada: começar uma mesa de verdade',
    sound: 'Som',
  },
  play: { first: 'Reproduzir a rodada', again: 'Reproduzir de novo' },
  languages: 'Idioma',
  start: {
    text: 'Começar a estimar',
    href: '/room/new',
  },
  join: {
    heading: 'Recebeu um convite? Entre em uma sala',
    label: 'Link, número ou nome',
    hint: 'Cole um link de convite ou digite o número de seis dígitos da sala ou o nome dela.',
    submit: 'Entrar na sala',
    invalid: 'Isso não é um link, número ou nome de sala. Confira e tente de novo.',
  },
  back: {
    heading: 'Voltar para …',
    all: 'As salas que você abriu neste dispositivo',
    href: '/room',
  },
  features: {
    title: 'O que a sala faz',
    text: 'Tudo de que um refinamento precisa, da primeira carta à exportação CSV.',
    result: {
      title: 'O cartão de resultado',
      text: 'Quem jogou cada carta, a média e quem deve explicar primeiro.',
    },
    phone: {
      title: 'Pronta para o celular',
      text: 'Uma mesa de verdade no celular: escolha uma carta e jogue uma rodada aqui mesmo.',
    },
    tracker: {
      title: 'Tópicos do seu tracker',
      text: 'Cole chaves de tickets ou links, ou importe o CSV do Jira, Linear, GitHub ou Azure DevOps. A sala mantém cada chave e link.',
      items: [
        'FPP-214 Novas tentativas de pagamento',
        'FPP-215 Fatura em PDF',
        'FPP-216 Login com SSO',
        'FPP-217 Modo escuro',
      ],
      note: 'Os resultados voltam por cópia: Markdown ou CSV.',
      link: { text: 'Como adicionar tópicos', href: '/docs/topics' },
    },
    reactions: { title: 'Reações', text: 'Jogue um emoji para um colega ou para a mesa.' },
    lock: {
      title: 'Salas com senha',
      text: 'Bloqueie uma sala com uma senha. O link de convite já a leva.',
      label: 'Senha',
    },
    decks: {
      title: 'Baralhos flexíveis',
      text: 'Fibonacci, tamanhos de camiseta, potências de dois ou suas próprias cartas.',
      names: ['Fibonacci', 'Tamanhos de camiseta', 'Potências de dois'],
    },
    more: [
      {
        time: '0:42',
        title: 'Cronômetro e revelação automática',
        text: 'As rodadas acabam na hora, as cartas viram sozinhas.',
      },
      { title: 'Espectadores', text: 'Acompanhe a mesa sem carta.' },
      { title: 'Definir um valor', text: 'Feche a estimativa do tópico.' },
      { title: 'Análises', text: 'Rodadas, consenso e dispersão por sessão.' },
      {
        title: 'Exportar e copiar',
        text: 'Copie o resumo como Markdown ou exporte-o como CSV.',
      },
    ],
    languages: {
      title: 'Seis idiomas',
      text: 'A sala segue o idioma do navegador de cada pessoa.',
    },
  },
  privacy: {
    title: 'Sua privacidade protegida',
    text: 'Sem conta, sem anúncios, não definimos cookies, e nenhuma carta sai do servidor antes da revelação.',
    policy: { text: 'Política de privacidade', href: '/privacy' },
    source: { text: 'Código no GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
    items: [
      { icon: 'user', title: 'Sem cadastro', text: 'Abra uma sala e compartilhe o link.' },
      {
        icon: 'cookie',
        title: 'Não definimos cookies',
        text: 'Nada para aceitar, então não há aviso.',
      },
      { icon: 'ban', title: 'Sem anúncios', text: 'Nada na página vende a sua atenção.' },
      {
        icon: 'eye',
        title: 'Votos ocultos',
        text: 'Nenhuma carta sai do servidor antes da revelação.',
      },
      { icon: 'code', title: 'Código aberto', text: 'Cada linha está pública no GitHub.' },
    ],
  },
  guide: {
    title: 'Guia de planning poker',
    text: 'Como story points e planning poker ajudam um time a concordar em uma estimativa.',
    link: { text: 'Ler o guia', href: '/guide' },
    chapters: [
      { text: 'Uma rodada, passo a passo', href: '/guide#a-planning-poker-round-step-by-step' },
      { text: 'Baralhos e escalas', href: '/guide#decks-and-scales' },
      { text: 'Story points, e por que não horas', href: '/guide#story-points-and-why-not-hours' },
      { text: 'O que significa uma dispersão', href: '/guide#what-a-spread-means' },
      { text: 'Planning poker remoto', href: '/guide#remote-planning-poker' },
    ],
  },
  contact: {
    title: 'Fale conosco',
    text: 'Feedback, uma pergunta ou um recurso que falta: lemos cada mensagem.',
    ways: [
      {
        icon: 'mail',
        text: 'Escreva para nós',
        note: 'O formulário de contato, uma pessoa responde',
        href: '/contact',
      },
      {
        icon: 'code',
        text: 'Abrir uma issue',
        note: 'Um erro ou um recurso, no GitHub',
        href: 'https://github.com/jkrumm/free-planning-poker/issues',
      },
      {
        icon: 'map',
        text: 'Ver o roadmap',
        note: 'O que vem agora e o que acabou de sair',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: 'Planos grátis comparados',
    caption: 'Planos grátis comparados',
    columns: {
      tool: 'Ferramenta',
      account: 'Conta',
      rounds: 'Rodadas',
      ads: 'Anúncios',
      cookies: 'Cookies',
      seats: 'Pessoas por sala',
      ahead: 'À nossa frente em',
    },
    ours: {
      account: 'Nenhuma',
      rounds: 'Sem limite',
      ads: 'Nenhum',
      cookies: 'Não definimos nenhum',
      seats: '30 jogadores',
    },
    tools: {
      kollabe: {
        account: 'Nenhuma para entrar',
        rounds: '4 reuniões por mês',
        ads: 'Sem anúncios',
        cookies: 'Sim, Microsoft Clarity',
        seats: '10',
        ahead: 'Jira, GitHub, Azure DevOps e Linear',
      },
      parabol: {
        account: 'Cadastro para começar',
        rounds: '10 reuniões por mês',
        ads: 'Não informado',
        cookies: 'Sim, rastreamento de terceiros',
        seats: 'Não informado por sala',
        ahead: 'Jira, GitHub, GitLab',
      },
      planitpoker: {
        account: 'Opcional',
        rounds: 'Sem limite',
        ads: 'Não informado',
        cookies: 'Cookies de sessão',
        seats: '7',
        ahead: 'Sem limite de jogadores no Premium',
      },
      'planning-poker-online': {
        account: 'Nenhuma',
        rounds: '9 rodadas por jogo',
        ads: 'Não informado',
        cookies: 'Sim, com aviso',
        seats: 'Sem limite',
        ahead: 'Linear, plugin do Jira',
      },
      'planningpoker-live': {
        account: 'Nenhuma',
        rounds: '1 crédito por sala',
        ads: 'Nos créditos iniciais',
        cookies: 'Sim, Google Analytics',
        seats: 'Sem limite',
        ahead: 'Aplicativos Zoom, Teams, Meet, Webex',
      },
      scrumpokerplay: {
        account: 'Nenhuma',
        rounds: 'Nenhum limite informado',
        ads: 'Não informado',
        cookies: 'Um cookie por sala',
        seats: '50',
        ahead: 'Chat da equipe',
      },
      theplanningpoker: {
        account: 'Nenhuma',
        rounds: 'Sem limite',
        ads: 'Não informado',
        cookies: 'Google Analytics, se aceito',
        seats: '30, com observadores',
        ahead: 'Títulos ao fim da sessão',
      },
    },
    footnote: 'Cada célula leva à página em que foi lida, em {day}.',
  },
  demo: {
    room: 'Time Alfa',
    you: 'Você',
    game: [
      'Corrigir o erro de digitação no e-mail de boas-vindas',
      'Exportar o relatório da sprint em CSV',
      'Entrar com uma conta Google',
    ],
    topic: 'Checkout: pagar com um cartão salvo',
    queue: ['Exportar o relatório da sprint em CSV', 'Modo escuro na página de configurações'],
    topics: {
      result: 'Busca pelo número do cliente',
      phone: 'E-mails de boas-vindas para novos times',
    },
  },
  close: {
    title: 'Sua próxima estimativa começa aqui',
    text: 'Um clique, um link para compartilhar.',
  },
}
