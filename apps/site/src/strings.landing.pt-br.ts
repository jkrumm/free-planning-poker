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
    'Planning poker grátis para times ágeis: abra uma sala, compartilhe o link, vote em segredo e revele tudo junto. Sem conta, sem limite de rodadas, código aberto.',
  hero: {
    // Two sentences, so a wide page breaks the headline between them.
    title: 'Planning poker grátis.',
    claim: 'Sem conta, sem limite de rodadas.',
    friction:
      'Para refinamentos remotos: sem cadastro, sem anúncios, sem aviso de cookies, e nenhuma carta chega a um navegador antes da revelação.',
  },
  // The row under the table. The figures are src/data/v1-figures.ts, filled in with their day.
  facts: {
    users: 'pessoas planejaram com a versão 1',
    estimations: 'estimativas com a versão 1',
    release: 'última versão, {day}',
    licence: 'licença de código aberto',
    read: 'Lido em {day}',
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
    table: {
      title: 'Ninguém vê um voto antes da revelação.',
      text: 'Nem o seu navegador. O servidor retém as cartas dos outros, então nenhuma mensagem que você recebe as leva antes da revelação.',
      proof: {
        before: 'Antes da revelação: um voto indica o lugar, nunca a carta',
        more: 'e mais {count}, um por voto',
        after: 'Na revelação: todas as cartas de uma vez',
        check:
          'Confira: abra uma sala, entre de novo como uma segunda pessoa em uma janela anônima, abra as ferramentas do desenvolvedor em uma, escolha em Rede o socket /api/ws/… e leia o que chega enquanto a outra vota.',
        window: 'Rede: /api/ws',
        captured: 'Capturado de uma sala local por este script',
      },
    },
    result: {
      title: 'A dispersão é a primeira coisa que você lê.',
      text: 'O resultado se monta ao lado da mesa: como caem os votos, a que distância estão uns dos outros e quem votou em quê.',
      points: [
        'A dispersão, desenhada em barras',
        'Cada carta, com quem a jogou',
        'A média e o valor decidido',
      ],
    },
    phone: {
      title: 'Suas cartas ficam ao alcance do polegar.',
      text: 'No celular, a mesa fica em pé e sua mão espera embaixo.',
      points: [
        'Cartas grandes o bastante para o polegar',
        'Os outros ficam na faixa lateral',
        'Revelar e votar de novo, ao alcance',
      ],
    },
  },
  open: {
    heading: 'Código aberto, tudo dele.',
    text: 'A sala, o servidor e esta página são públicos sob a AGPLv3. Leia o código, rode-o no seu próprio servidor ou altere-o.',
    links: [
      { term: 'Licença', text: 'AGPLv3', href: '/imprint#license' },
      {
        term: 'Código-fonte',
        text: 'github.com/jkrumm/free-planning-poker',
        href: 'https://github.com/jkrumm/free-planning-poker',
      },
      { term: 'Hospedagem própria', text: 'Um arquivo compose', href: '/self-hosting' },
    ],
    kept: {
      heading: 'O que uma sala guarda',
      items: [
        'As rodadas que ela teve: a carta de cada lugar pelo número do lugar, a dispersão e o valor final.',
        'O nome dela, as configurações e os tópicos.',
        'Nomes e votos ainda não revelados, por seis horas após o último evento.',
      ],
    },
    never: {
      heading: 'O que nunca é armazenado',
      items: [
        'Uma conta, um endereço de e-mail ou uma senha.',
        'Seu nome no histórico, que conta os lugares por número.',
        'Um cookie, um anúncio ou um rastreador de terceiros.',
      ],
    },
    privacy: { text: 'Todos os detalhes, na página de privacidade', href: '/privacy' },
  },
  compare: {
    heading: 'Onde os planos grátis param.',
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
  questionsTitle: 'Perguntas que os times fazem antes de começar.',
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
      question: 'Meu time precisa instalar alguma coisa?',
      answer: 'Não. O link abre em um navegador atual, no notebook ou no celular.',
    },
    {
      question: 'Posso manter uma sala privada?',
      answer:
        'Sim. Bloqueie com uma senha. O link de convite leva a senha; quem tem só o número ou o nome precisa digitá-la.',
    },
    {
      question: 'Quem vê os votos?',
      answer:
        'Ninguém, até a revelação: o servidor retém cada carta. O histórico guarda as cartas pelo número do lugar, nunca pelo nome.',
    },
  ],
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
  band: {
    title: 'Sua próxima estimativa começa aqui.',
    text: 'Um clique, um link para compartilhar, sem conta.',
  },
}
