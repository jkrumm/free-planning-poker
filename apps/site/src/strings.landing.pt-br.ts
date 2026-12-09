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
    'Planning poker grátis para times ágeis. Jogue uma rodada aqui mesmo e depois abra uma sala para o seu time: sem conta, sem limite de rodadas, código aberto.',
  hero: {
    title: 'Jogue uma rodada de planning poker',
    description:
      'Três colegas já estão sentados. Escolha sua carta: ninguém a vê até as quatro cartas serem reveladas juntas.',
  },
  game: {
    topicOf: 'Tópico {no} de {count}',
    agreed: 'O jogo é só isso.',
    agreedNext: 'Numa sala de verdade, este consenso decide o tópico.',
    near: 'Quase de acordo.',
    nearNext: 'Numa sala de verdade, um clique decide.',
    split: 'Ainda sem acordo.',
    splitNext:
      'Numa sala de verdade, a carta mais baixa e a mais alta explicam primeiro, e depois todos votam de novo.',
    talkNext: 'Numa sala de verdade, vocês conversam e votam de novo.',
    noEstimate: 'Sem estimativa nesta rodada.',
    start: {
      text: 'Começar uma mesa de verdade',
      href: chromePtBr.start.href,
    },
    skip: 'Pular a rodada: começar uma mesa de verdade',
    note: 'Grátis, código aberto, sem cadastro.',
    free: 'Continua sem cadastro.',
    next: 'Próximo tópico',
    again: 'Jogar de novo',
    sound: 'Som',
  },
  languages: 'Idioma',
  start: chromePtBr.start,
  join: {
    heading: 'Tem um link? Entre em uma sala',
    label: 'Sala',
    hint: 'Cole um link de convite ou digite o número de seis dígitos da sala ou o nome dela.',
    submit: 'Entrar na sala',
    invalid: 'Isso não é um link, número ou nome de sala. Confira e tente de novo.',
  },
  back: {
    heading: 'Voltar para …',
    all: 'As salas que você abriu neste dispositivo',
    href: '/room',
  },
  round: {
    heading: 'A mesma mesa, com o seu time',
    description: 'Três passos desta página até uma estimativa decidida.',
    steps: [
      {
        title: 'Comece uma mesa',
        text: 'Um clique coloca você na mesa e copia o link de convite.',
      },
      {
        title: 'Compartilhe o link',
        text: 'Seu time abre o link e digita um nome. Qualquer navegador serve, inclusive no celular.',
      },
      {
        title: 'Vote e revele',
        text: 'Revele quando todos estiverem prontos, ou deixe o último voto iniciar uma contagem regressiva curta.',
      },
    ],
  },
  open: {
    heading: 'Nada para acreditar sem conferir',
    description: 'Não temos logos para mostrar. Cada afirmação aqui você pode conferir sozinho.',
    items: [
      {
        claim: 'Código aberto sob a AGPLv3',
        fact: 'A sala, a API e a configuração do banco de dados são públicas, linha por linha.',
        link: {
          text: 'Código-fonte no GitHub',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        claim: 'Para você mesmo hospedar',
        fact: 'Um arquivo compose inicia a sala, a API e o PostgreSQL no seu próprio servidor.',
        link: {
          text: 'Hospedagem própria',
          href: '/self-hosting',
        },
      },
      {
        claim: 'Sem cookie e sem banner',
        fact: 'As visitas são contadas pelo Umami, sem cookies. O histórico conhece os lugares por número, nunca por nome.',
        link: {
          text: 'Privacidade, em palavras simples',
          href: '/privacy',
        },
      },
      {
        claim: 'Nenhum voto aparece antes da revelação',
        fact: 'O servidor segura cada carta, então nem a aba de rede do navegador mostra uma antes da hora.',
        link: {
          text: 'O código que os esconde',
          href: 'https://github.com/jkrumm/free-planning-poker/blob/master/packages/room-core/src/project.ts',
        },
      },
    ],
  },
  free: {
    heading: 'O plano grátis é o produto inteiro',
    description: 'Tudo, e onde termina.',
    rows: [
      {
        what: 'Preço',
        detail: 'Grátis, sem período de teste e sem anúncios.',
      },
      {
        what: 'Rodadas e salas',
        detail: 'Sem limite para nenhuma das duas.',
      },
      {
        what: 'Pessoas por sala',
        detail: '30 jogadores e mais 20 espectadores.',
      },
      {
        what: 'Contas',
        detail: 'Nenhuma. Cada pessoa digita um nome.',
      },
      {
        what: 'Baralhos',
        detail:
          'Fibonacci, Fibonacci modificado, tamanhos de camiseta e potências de dois, com cartas de abstenção e de pausa.',
      },
      {
        what: 'Tópicos',
        detail:
          'Digite, cole uma lista ou solte a exportação CSV da sua ferramenta: até 200 por sala.',
      },
      {
        what: 'Ainda não tem',
        detail:
          'Um app para Jira e webhooks para Slack ou Teams. O roadmap mostra o que vem a seguir.',
      },
      {
        what: 'Quem paga',
        detail: 'O mantenedor, com ajuda de doações.',
      },
    ],
    roadmap: {
      text: 'O roadmap',
      href: '/roadmap',
    },
  },
  questionsTitle: 'Perguntas que os times fazem antes de começar',
  questions: [
    {
      question: 'A rodada nesta página é uma sala de verdade?',
      answer:
        'É a mesa de verdade, com três bots, jogada no seu navegador. Nada do que você escolhe sai desta página.',
    },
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
      question: 'Quantas pessoas cabem em uma sala?',
      answer:
        'Até 30 jogadores e 20 espectadores. Quem conduz a reunião pode ficar como espectador.',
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
    room: 'Team Alpha',
    you: 'Você',
    topics: [
      'Corrigir o erro de digitação no e-mail de boas-vindas',
      'Exportar o relatório da sprint em CSV',
      'Entrar com uma conta Google',
    ],
  },
  band: {
    title: 'Traga o seu time para a mesa.',
  },
}
