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
  builtWith: 'Feito com {basalt} e {rollhook}',
  backToTop: 'Voltar ao topo',
  vs: {
    indexTitle: 'Comparações',
    href: '/vs',
  },
}

export const landingPtBr: LandingWords = {
  description:
    'Free-Planning-Poker.com: estime seus story points sem complicação. Compartilhe um link e estime. Sem cadastro, rodadas ilimitadas, código aberto.',
  motion: { pause: 'Pausar movimento', play: 'Retomar movimento' },
  hero: {
    mark: 'Free-Planning-Poker.com',
    line: 'Estime seus story points sem complicação',
    text: 'Compartilhe um link e estime. Sem cadastro, rodadas ilimitadas.',
  },
  proof: {
    users: 'Usuários',
    estimates: 'Estimativas',
    caption: 'Adorado por times ágeis do mundo todo',
  },
  start: chromePtBr.start,
  join: {
    heading: 'Tem convite? Entre em uma sala',
    label: 'Link, número ou nome',
    hint: 'Cole um link de convite, ou digite o número de seis dígitos da sala ou o nome dela.',
    submit: 'Entrar na sala',
    invalid: 'Isso não é um link, número ou nome de sala. Confira e tente de novo.',
  },
  back: {
    heading: 'Voltar para …',
    all: 'As salas que você abriu neste dispositivo',
    href: '/room',
  },
  live: {
    tag: 'Demo ao vivo',
    auto: {
      label: 'Demo',
      line: 'Ela roda sozinha até você entrar na mesa.',
      take: 'Ocupe um lugar',
    },
  },
  game: {
    topicOf: 'Tópico {no} de {count}',
    pick: 'Escolha sua carta para votar.',
    agreed: 'Essa é uma rodada completa.',
    agreedNext: 'Seu time terá esta mesma mesa, em qualquer navegador.',
    near: 'Quase de acordo.',
    nearNext: 'Decida por uma carta ou vote de novo.',
    split: 'Ainda sem acordo.',
    splitNext: 'A carta mais baixa e a mais alta explicam primeiro, depois todos votam de novo.',
    noEstimate: 'Sem estimativa nesta rodada.',
    talkNext: 'Converse e vote de novo.',
    start: { text: 'Começar uma mesa de verdade', href: chromePtBr.start.href },
    skip: 'Pular a rodada: começar uma mesa de verdade',
    sound: 'Som',
  },
  play: { first: 'Executar a rodada', again: 'Executar de novo' },
  languages: 'Idioma',
  features: {
    title: 'O que a sala faz',
    text: 'Uma mesa, tudo que um refinamento precisa, nada para configurar.',
    result: {
      title: 'O cartão de resultado',
      text: 'Quem votou em cada carta, a média e quem deve explicar primeiro.',
    },
    link: {
      title: 'Um link reúne o time',
      text: 'Sem conta. Abra uma sala, envie o link, e todos entram.',
      host: 'free-planning-poker.com',
      path: '/room/',
      room: 'team-alpha',
    },
    decks: {
      title: 'Baralhos para cada time',
      text: 'Fibonacci, Fibonacci modificada, tamanhos de camiseta, potências de dois ou os seus próprios valores. Todo baralho tem a carta ? e a carta de pausa.',
      names: ['Fibonacci', 'Modificada', 'Tamanhos de camiseta', 'Potências de dois'],
    },
    topics: {
      title: 'Tópicos, se quiser',
      text: 'Uma rodada não precisa de tópico. Digite um, ou cole uma lista.',
      items: ['Novas tentativas de pagamento', 'Fatura em PDF', 'Tópico sem título'],
    },
    reactions: {
      title: 'Reações',
      text: 'Envie um emoji para um colega ou para a mesa.',
    },
    lock: {
      title: 'Salas com senha',
      text: 'Bloqueie uma sala com uma senha. O link de convite já a leva.',
      label: 'Senha',
      sample: 'orbit-4821',
    },
    spectators: {
      title: 'Espectadores',
      text: 'Acompanhe a mesa sem carta. Vote de novo em um só passo.',
    },
    timer: {
      title: 'Cronômetro e revelação automática',
      text: 'As rodadas acabam na hora, as cartas viram sozinhas.',
      time: '0:42',
    },
    languages: {
      title: 'Seis idiomas',
      text: 'A sala segue o idioma do navegador de cada pessoa.',
    },
  },
  deck: {
    title: 'Crie seu próprio baralho',
    text: 'Digite até 20 cartas. Cada carta é um número, ou um nome de até 8 caracteres com o seu número. O número é o que as estatísticas comparam.',
    field: 'Seu próprio baralho',
    examples: [
      { name: 'Frutas', typed: '🫐=1 🍒=2 🍎=3 🥥=5 🍍=8 🍉=13' },
      { name: 'Animais', typed: '🐭=1 🐰=2 🐶=3 🐴=5 🐘=8 🐋=13' },
    ],
  },
  devices: {
    title: 'Funciona em qualquer dispositivo',
    text: 'Celular, tablet ou notebook: a mesa cabe na tela, para até 30 pessoas em uma sala.',
    figure: '30',
    figureText: 'pessoas em uma mesa',
  },
  tickets: {
    title: 'Integre sua ferramenta de planejamento',
    text: 'Traga os tickets do Jira, Linear, Azure DevOps ou GitHub, e leve as estimativas de volta.',
    from: 'Tickets vindos de',
    tools: ['Jira', 'Linear', 'Azure DevOps', 'GitHub'],
    in: {
      title: 'Cole ou importe',
      text: 'Cole chaves ou links de tickets, uma por linha, ou solte a exportação CSV da sua ferramenta. Cada chave e cada link fica com o seu tópico.',
      items: [
        'FPP-214 Novas tentativas de pagamento',
        'FPP-215 Fatura em PDF',
        'FPP-216 Login com SSO',
        'FPP-217 Modo escuro',
      ],
    },
    out: {
      title: 'Copie ou exporte',
      text: 'Cada tópico com o seu valor final: copie em Markdown ou exporte em CSV.',
      formats: ['Markdown', 'CSV'],
      rows: [
        { key: 'FPP-214', value: '5' },
        { key: 'FPP-215', value: '3' },
        { key: 'FPP-216', value: '8' },
      ],
    },
    planned: {
      flag: 'Planejado',
      text: 'As conexões com Jira e Linear vêm depois do lançamento.',
    },
  },
  open: {
    title: 'Código aberto e privacidade',
    text: 'Cada linha é pública no GitHub. Sem conta, sem anúncios, não definimos cookies, e nenhuma carta sai do servidor antes da revelação.',
    items: [
      {
        icon: 'code',
        title: 'Código aberto',
        text: 'O código está no GitHub, sob a licença AGPL-3.0.',
      },
      {
        icon: 'map',
        title: 'Rode por conta própria',
        text: 'Hospede a sua própria cópia no seu servidor.',
      },
      { icon: 'user', title: 'Sem conta', text: 'Abra uma sala e compartilhe o link.' },
      {
        icon: 'cookie',
        title: 'Não definimos cookies',
        text: 'Nada para aceitar, então não há aviso.',
      },
      {
        icon: 'eye',
        title: 'Votos ocultos',
        text: 'Nenhuma carta sai do servidor antes da revelação.',
      },
      { icon: 'ban', title: 'Sem anúncios', text: 'Nada na página vende a sua atenção.' },
    ],
    links: [
      { text: 'Código no GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
      { text: 'Hospedagem própria', href: '/self-hosting' },
      { text: 'Política de privacidade', href: '/privacy' },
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
    title: 'Fale comigo',
    text: 'Feedback, uma dúvida ou um recurso que faz falta: eu leio cada mensagem.',
    ways: [
      {
        icon: 'mail',
        text: 'Escreva para mim',
        note: 'O formulário de contato, respondido por mim',
        href: '/contact',
      },
      {
        icon: 'code',
        text: 'Abrir uma issue',
        note: 'Um bug ou um recurso, no GitHub',
        href: 'https://github.com/jkrumm/free-planning-poker/issues',
      },
      {
        icon: 'map',
        text: 'Ver o roadmap',
        note: 'O que vem depois e o que acabou de sair',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: 'Planos grátis comparados',
    columns: {
      tool: 'Ferramenta',
      account: 'Conta',
      rounds: 'Rodadas',
      ads: 'Anúncios',
      cookies: 'Cookies',
      seats: 'Pessoas por sala',
    },
    ours: {
      account: 'Nenhuma',
      rounds: 'Sem limite',
      ads: 'Nenhum',
      cookies: 'Não definimos nenhum',
      seats: '30 pessoas',
    },
    tools: {
      kollabe: {
        account: 'Nenhuma para entrar',
        rounds: '4 reuniões por mês',
        ads: 'Sem anúncios',
        cookies: 'Sim, Microsoft Clarity',
        seats: '10',
      },
      parabol: {
        account: 'Cadastro para começar',
        rounds: '10 reuniões por mês',
        ads: 'Não informado',
        cookies: 'Sim, rastreamento de terceiros',
        seats: 'Não informado por sala',
      },
      planitpoker: {
        account: 'Opcional',
        rounds: 'Sem limite',
        ads: 'Não informado',
        cookies: 'Cookies de sessão',
        seats: '7',
      },
      'planning-poker-online': {
        account: 'Nenhuma',
        rounds: '9 rodadas por partida',
        ads: 'Não informado',
        cookies: 'Sim, com aviso',
        seats: 'Sem limite',
      },
      'planningpoker-live': {
        account: 'Nenhuma',
        rounds: '1 crédito por sala',
        ads: 'Nos créditos iniciais',
        cookies: 'Sim, Google Analytics',
        seats: 'Sem limite',
      },
      scrumpokerplay: {
        account: 'Nenhuma',
        rounds: 'Nenhum limite informado',
        ads: 'Não informado',
        cookies: 'Um cookie por sala',
        seats: '50',
      },
      theplanningpoker: {
        account: 'Nenhuma',
        rounds: 'Sem limite',
        ads: 'Não informado',
        cookies: 'Google Analytics, se aceito',
        seats: '30, com espectadores',
      },
    },
  },
  demo: {
    room: 'Time Alfa',
    you: 'Você',
    game: [
      'Erro no e-mail de boas-vindas',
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
    title: 'Compartilhe um link e estime',
    text: 'Sem cadastro, rodadas ilimitadas, código aberto.',
  },
}
