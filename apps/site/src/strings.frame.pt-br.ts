// The frame and the article pages in Brazilian Portuguese, in the terms of docs/v9/glossary-i18n.md. The header and
// footer words are the Portuguese landing page's (strings.landing.pt-br.ts). A draft until a speaker has read it
// (data/landing-languages.ts).
import type { ArticleWords } from './strings.frame.ts'

export const article: ArticleWords = {
  titleSuffix: ' | Free Planning Poker',
  questionsHeading: 'Perguntas',
  updatedLabel: 'Atualizado em',
  byline: { author: 'Por {name}', readingTime: '{minutes} min de leitura' },
  onThisPage: 'Nesta página',
  breadcrumbHome: 'Início',
  sectionNames: {
    guides: 'Guias',
    glossary: 'Glossário',
    vs: 'Comparações',
    blog: 'Blog',
    docs: 'Documentação',
  },
  relatedTerms: 'Termos relacionados',
  inTheGuide: 'No guia',
  moreGuides: 'Para se aprofundar',
  pillarGuide: 'Planning poker explicado: o guia',
  article: {
    guideNav: 'Guia',
    startHere: 'Comece aqui',
    draft: 'Rascunho',
    guidesDescription:
      'O guia de planning poker e páginas para se aprofundar: qual baralho usar, story points ou horas, o que é uma dispersão grande, times remotos e times grandes.',
    blogTitle: 'Blog',
    blogDescription:
      'Artigos sobre como fazer planning poker com o seu time e sobre o que muda no Free Planning Poker.',
    blogHeading: 'Notas sobre estimativa em equipe',
    guidesHeading: 'Guias de planning poker',
    glossaryHeading: 'Glossário de planning poker',
    vsHeading: 'Free Planning Poker em comparação',
    action: 'Abra uma sala, envie o link, vote.',
    readNext: 'Leia em seguida',
    breadcrumb: 'Trilha de navegação',
    figures: {
      split: 'Uma rodada dividida: 3, 5, 8 e 13 revelados.',
      agreement: 'Consenso: todos os 24 jogadores jogaram 8.',
      result: 'O cartão Resultado de uma rodada.',
      voting: 'Uma rodada em andamento: quatro de oito jogadores já votaram.',
    },
  },
  docs: {
    contributors:
      'Vai mexer no código? Os documentos para quem contribui estão no repositório (em inglês).',
    contributorsHref: 'https://github.com/jkrumm/free-planning-poker/blob/master/docs/README.md',
    neighboursLabel: 'Mais páginas',
    previous: 'Anterior',
    next: 'Próxima',
    all: 'Todas as páginas',
  },
  search: {
    label: 'Buscar',
    placeholder: 'Busque na documentação, nos guias e nos posts',
    closeLabel: 'Fechar a busca',
    allLabel: 'Tudo',
    typeLabels: {
      docs: 'Documentação',
      guide: 'Guias',
      blog: 'Blog',
      glossary: 'Glossário',
      vs: 'Comparações',
    },
    emptyLabel: 'Nenhuma página encontrada.',
    resultsLabel: 'Resultados',
    loadingLabel: 'Buscando',
    errorLabel: 'Não foi possível carregar a busca.',
  },
  vs: {
    ourName: 'Free Planning Poker',
    here: 'Aqui',
    toolSite: 'O próprio site do {tool}',
    href: '/vs',
    indexTitle: 'Comparações',
    indexDescription:
      'As ferramentas que as equipes comparam com a nossa: um limite de cada uma, como a própria página diz, com data e link, ao lado do nosso.',
    checked: 'Verificado em {day}',
    checkedNote:
      'Todos os fatos sobre {tool} abaixo foram lidos na data indicada, na própria página do {tool}, e cada linha tem o link dessa página. A coluna do Free Planning Poker descreve a versão 9.0.0.',
    caption: 'O que o {tool} diz sobre si e o que o Free Planning Poker faz no mesmo ponto',
    topicHeading: 'Tema',
    aheadHeading: 'Na frente',
    aheadLabel: 'Na frente:',
    even: 'Empate',
    readOn: 'Lido em',
  },
  languages: 'Idiomas',
  glossaryIndex: {
    title: 'Glossário',
    description:
      'Definições curtas dos termos que um time consulta ao estimar: story points, sequência de Fibonacci, dispersão, consenso e outros.',
  },
  feed: {
    title: 'Blog do Free Planning Poker',
    description: 'Artigos do projeto Free Planning Poker.',
  },
}
