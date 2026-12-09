// The landing page in Brazilian Portuguese: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromePtBr: ChromeStrings = {
  homeTitle: 'Free Planning Poker | Estimativas rápidas e fáceis',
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
    statistics: {
      text: 'Estatísticas',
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
    'Planning poker grátis para times ágeis: abra uma mesa, compartilhe o link, vote em segredo e revele junto. Sem conta, sem limite de rodadas, código aberto.',
  hero: {
    eyebrow: 'Planning poker grátis e de código aberto',
    title: 'A estimativa com que todo o seu time concorda',
    description:
      'Para times remotos e híbridos, direto no navegador. Jogue uma rodada abaixo para ver como funciona.',
    noSignup: 'Sem cadastro.',
  },
  play: {
    label: 'Uma mesa de demonstração para jogar',
    turn: 'Sua vez: escolha sua carta.',
    voted: 'Todos votaram. Vire as cartas com “{reveal}”.',
    spread: 'Bem distantes. Conversem e votem de novo.',
    second: 'Segunda rodada, depois da conversa. Escolha sua carta de novo.',
    agreed: 'Duas rodadas, uma estimativa.',
    apart: 'Ainda divididos. Numa mesa de verdade, vocês conversariam mais uma vez.',
    replay: 'Jogar de novo',
  },
  languages: 'Idioma',
  start: {
    text: 'Abrir uma mesa',
    href: '/room/new',
  },
  join: {
    door: 'Entrar em uma mesa',
    label: 'Link, número ou nome',
    hint: 'Cole um link de convite ou digite o número de seis dígitos da sala ou o nome dela.',
    submit: 'Entrar na sala',
    invalid: 'Isso não é um link, número ou nome de sala. Confira e tente de novo.',
  },
  back: {
    heading: 'Voltar para',
    all: 'Suas salas neste dispositivo',
    href: '/room',
  },
  walk: {
    heading: 'Uma rodada, do começo ao fim',
    steps: [
      {
        title: 'Convidar',
        text: 'Abra uma mesa e você já está sentado, com o link de convite já copiado. Cole-o no chat do seu time.',
      },
      {
        title: 'Votar',
        text: 'Todos escolhem uma carta em segredo. A mesa mostra quem votou, nunca o quê, até a última carta cair.',
      },
      {
        title: 'Revelar',
        text: 'As cartas viram juntas e a mesa mostra a média. Quando todas as cartas concordam, o tópico está decidido.',
      },
    ],
    more: {
      text: 'Cada passo de uma rodada na documentação',
      href: '/docs/rounds',
    },
  },
  hidden: {
    heading: 'Por que as cartas ficam viradas',
    text: 'O primeiro número dito em voz alta puxa cada estimativa que vem depois. Cartas escondidas mantêm cada estimativa sua, e a revelação mostra o que o time pensa de verdade.',
    loud: {
      label: 'Dito em voz alta',
      note: 'Todos seguem o primeiro número.',
    },
    down: {
      label: 'Jogado com a carta virada',
      note: 'Duas pessoas viram algo que os outros deixaram passar.',
    },
    server:
      'Escondido é escondido: o servidor segura cada carta até a revelação, e nem a aba de rede de um navegador mostra um voto antes da hora.',
  },
  trust: {
    heading: 'Fatos que você pode conferir',
    items: [
      {
        label: 'Licença',
        fact: 'AGPLv3',
        text: 'Código aberto, cada linha: a sala, a API e esta página.',
        link: {
          text: 'Código-fonte no GitHub',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        label: 'Seus dados',
        fact: 'Sem cookies',
        text: 'O Umami conta as visitas sem usá-los. O histórico conhece os lugares por número, nunca por nome.',
        link: {
          text: 'O que é guardado',
          href: '/privacy',
        },
      },
      {
        label: 'Idiomas',
        fact: 'Seis idiomas',
        text: 'A sala fala inglês, alemão, espanhol, francês, chinês e português do Brasil.',
        link: {
          text: 'Idiomas na sala',
          href: '/docs/languages',
        },
      },
      {
        label: 'Hospedagem',
        fact: 'Um arquivo compose',
        text: 'Rode a sala, a API e o PostgreSQL em um servidor seu.',
        link: {
          text: 'Hospedagem própria',
          href: '/self-hosting',
        },
      },
    ],
  },
  depth: {
    heading: 'Feito para planejamento de sprint de verdade',
    description: 'O que um time precisa depois da primeira rodada.',
    items: [
      {
        title: 'Todos os baralhos comuns',
        text: 'Fibonacci, Fibonacci modificada, tamanhos de camiseta e potências de dois. Os tamanhos de camiseta viram números, então todo resultado se compara.',
      },
      {
        title: 'Lugares para o time todo',
        text: 'Os lugares diminuem conforme a mesa enche, os espectadores assistem sem votar, e quem está ausente nunca segura a revelação.',
      },
      {
        title: 'Uma fila de tópicos',
        text: 'Enfileire os tópicos da sprint, e um clique leva a mesa ao próximo tópico.',
      },
      {
        title: 'À vontade no celular',
        text: 'A mesa fica em pé, com sua mão embaixo, ao alcance do polegar.',
      },
      {
        title: 'Análises das suas rodadas',
        text: 'Com que frequência a sala chegou a um consenso, quais cartas venceram e o quanto as cartas ficaram distantes.',
      },
      {
        title: 'Um lugar que espera por você',
        text: 'Recarregar a página, um celular em repouso ou uma nova versão do servidor nunca custam seu lugar nem seu voto.',
      },
    ],
  },
  free: {
    heading: 'Grátis, e onde termina',
    description: 'Todo time recebe a mesma mesa. Estes são os limites dela, todos.',
    rows: [
      {
        what: 'Preço',
        limit: 'Nada. Não existe plano pago.',
      },
      {
        what: 'Rodadas e salas',
        limit: 'Sem limite',
      },
      {
        what: 'Jogadores',
        limit: '{players} por sala, mais {spectators} espectadores',
      },
      {
        what: 'Tópicos na fila',
        limit: 'Até {topics} de cada vez',
      },
      {
        what: 'Integração com gerenciadores',
        limit: 'Nenhuma. Cole uma lista ou uma exportação CSV na fila.',
      },
    ],
  },
  questionsTitle: 'Perguntas que os times fazem antes de começar',
  questions: [
    {
      question: 'O Free Planning Poker é mesmo grátis?',
      answer:
        'Sim. Todos os recursos são grátis, sem limite de rodadas ou salas e sem anúncios. Não existe plano pago, e o projeto é de código aberto.',
    },
    {
      question: 'Preciso de uma conta?',
      answer:
        'Não. Abra uma sala e compartilhe o link; cada pessoa digita um nome. Nada mais é pedido.',
    },
    {
      question: 'Posso manter uma sala privada?',
      answer:
        'Sim. Bloqueie com uma senha. O link de convite leva a senha; quem tem só o número ou o nome precisa digitá-la.',
    },
    {
      question: 'O que fica registrado sobre mim?',
      answer:
        'As visitas são contadas pelo Umami, sem cookies. Nenhum voto, nome, sala ou senha chega às estatísticas, e o histórico conhece os lugares por número.',
    },
  ],
  demo: {
    room: 'Time Alfa',
    topic: 'Busca pelo número do cliente',
    queue: ['Exportar o relatório da sprint em CSV', 'Modo escuro na página de configurações'],
    you: 'Você',
    slug: 'team-alpha',
  },
  band: {
    title: 'Sua próxima estimativa começa nesta mesa',
    figure: 'A mesa do topo da página, depois da segunda rodada.',
  },
}
