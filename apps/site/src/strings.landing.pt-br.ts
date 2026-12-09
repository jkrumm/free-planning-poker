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
    'Planning poker grátis para times ágeis: abra uma sala, compartilhe o link e estimem juntos os story points. Sem conta, sem limite de rodadas e de código aberto.',
  languages: 'Idioma',
  hero: {
    eyebrow: 'Planning poker grátis e de código aberto',
    title: 'Estimem juntos, cada um no seu lugar em segundos',
    description:
      'Abra uma sala, compartilhe o link e vote. Sem conta, sem limite de rodadas, e ninguém vê uma carta antes da revelação.',
    figure:
      'Uma sala em ação: seis pessoas votam, as cartas mostram uma dispersão de 3 a 13 e a segunda rodada concorda em 5.',
  },
  start: {
    text: 'Começar a estimar',
    href: '/room/new',
  },
  join: {
    heading: 'Entrar em uma sala',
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
  claims: {
    heading: 'Cinco promessas que você pode conferir',
    description:
      'Cada uma é cumprida pela forma como o produto foi construído, não por uma configuração.',
    items: [
      {
        claim: 'Desta página até um lugar na mesa em menos de 10 segundos',
        fact: 'Um clique em “Começar a estimar”, um campo de nome, sem conta e sem nenhuma janela no meio.',
      },
      {
        claim: 'Sem limite de rodadas ou salas, e sem anúncios',
        fact: 'Rodadas e salas ilimitadas e 30 jogadores por sala, enquanto os planos gratuitos de outros param entre 7 e 10. Nada é pago.',
      },
      {
        claim: 'Ninguém vê um voto antes da revelação',
        fact: 'Nem mesmo na aba de rede do navegador: o servidor retém cada carta até a revelação.',
      },
      {
        claim: 'Sem conta, sem cookie, sem aviso na tela e sem nome em nenhum registro',
        fact: 'As visitas são contadas pelo Umami, sem cookies. O histórico conhece os lugares por número, nunca por nome.',
      },
      {
        claim: 'Recarregar a página nunca custa o seu lugar ou o seu voto',
        fact: 'Nem um celular em repouso ou uma nova versão do servidor: o seu lugar espera por você.',
      },
    ],
  },
  features: {
    heading: 'O produto de verdade, rodando',
    description:
      'Cada quadro é a própria mesa do produto numa sala simulada, sem nada gravado: nem vídeo nem captura de tela.',
    reveal: {
      title: 'A revelação mostra a dispersão',
      text: 'As cartas viram numa única onda e o resultado lista cada carta com quem a jogou, então a dispersão é a primeira coisa que você lê.',
    },
    decks: {
      title: 'Um baralho para cada time',
      text: 'Fibonacci, Fibonacci modificada, tamanhos de camiseta e potências de dois. Os tamanhos de camiseta correspondem a números de Fibonacci, então todo resultado pode ser comparado.',
      switch: 'Baralho',
      names: {
        fibonacci: 'Fibonacci',
        'modified-fibonacci': 'Modificada',
        't-shirt': 'Camiseta',
        'powers-of-two': 'Potências de 2',
      },
    },
    grow: {
      title: 'De 3 a 30 lugares',
      text: 'A mesa passa para lugares menores conforme a sala enche, e um lugar ausente nunca segura a revelação.',
    },
    insights: {
      title: 'Análises de cada rodada',
      text: 'Uma sala de exemplo com doze tópicos: quantas vezes houve consenso e em quais cartas ela se decidiu, calculado a partir das rodadas.',
      agreed: '{agreed} de {rounds}',
      summary: '{label}: {value}',
      topics: '{count, plural, one {# tópico} many {# de tópicos} other {# tópicos}}',
    },
    invite: {
      title: 'Uma sala bloqueada, um link',
      text: 'Bloqueie uma sala com uma senha. O link de convite já a leva junto, então quem tem o link entra direto.',
    },
  },
  round: {
    heading: 'Como funciona uma rodada',
    description: 'Quatro passos desta página até uma estimativa decidida.',
    step: '{no}. {title}',
    steps: [
      {
        title: 'Abra uma sala',
        text: '“Começar a estimar” coloca você na mesa na hora e copia o link de convite.',
      },
      {
        title: 'Compartilhe o link',
        text: 'Seu time abre e digita um nome. Sem conta, sem aplicativo.',
      },
      {
        title: 'Votem',
        text: 'Cada pessoa escolhe uma carta. Ninguém vê a carta dos outros antes da revelação.',
      },
      {
        title: 'Revelem e decidam',
        text: 'Com consenso, o tópico se decide sozinho. Com dispersão, aparece quem votou mais baixo e mais alto, e um clique define o valor ou abre uma nova votação.',
      },
    ],
  },
  open: {
    heading: 'Código aberto, e você pode hospedar',
    text: 'O Free Planning Poker é de código aberto sob a AGPLv3. A sala, a API e o banco de dados rodam a partir de um único arquivo compose no seu próprio servidor.',
    repository: {
      text: 'Código-fonte no GitHub',
      href: 'https://github.com/jkrumm/free-planning-poker',
    },
    selfHosting: {
      text: 'Hospedagem própria com um arquivo compose',
      href: '/self-hosting',
    },
    licence: {
      text: 'A licença',
      href: '/imprint#license',
    },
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
      question: 'Quantas pessoas cabem em uma sala?',
      answer:
        'Até 30 jogadores e 20 espectadores. Quem conduz a reunião pode ficar como espectador.',
    },
    {
      question: 'Alguém consegue ver meu voto antes da revelação?',
      answer:
        'Não. O servidor mantém cada carta escondida até a revelação, então nem a aba de rede do navegador mostra o voto de outra pessoa.',
    },
    {
      question: 'Posso manter uma sala privada?',
      answer:
        'Sim. Bloqueie com uma senha. O link de convite leva a senha; quem tem só o número ou o nome precisa digitá-la.',
    },
    {
      question: 'Podemos rodar no nosso próprio servidor?',
      answer:
        'Sim. Um arquivo compose inicia a sala, a API e o PostgreSQL. A página de hospedagem própria lista os comandos.',
    },
    {
      question: 'O que fica registrado sobre mim?',
      answer:
        'As visitas são contadas pelo Umami, sem cookies. Nenhum voto, nome, sala ou senha chega às estatísticas, e o histórico conhece os lugares por número.',
    },
  ],
  demo: {
    room: 'Time Alfa',
    topic: 'Checkout: pagar com um cartão salvo',
    queue: ['Exportar o relatório da sprint em CSV', 'Modo escuro na página de configurações'],
    topics: {
      reveal: 'Busca pelo número do cliente',
      grow: 'Planejamento trimestral: time de pagamentos',
      decks: 'E-mails de boas-vindas para novos times',
      invite: 'Notas da versão no aplicativo',
    },
    slug: 'team-alpha',
    password: 'orbit-42',
  },
  band: {
    title: 'Sua próxima estimativa começa aqui',
    text: 'Um clique, um link para compartilhar, sem conta.',
  },
}
