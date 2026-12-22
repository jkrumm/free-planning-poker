import type { GuideWords } from './strings.guide.en.ts'

export const guidePtBr: GuideWords = {
  topic: 'Checkout: pagar com um cartão salvo',
  team: ['Mara', 'Friederike', 'Aiko', 'Jonas', 'Pål', 'Luis', 'Zoë'],
  round: {
    label: 'A mesa em cada passo da rodada',
    quotes: [
      {
        name: 'Friederike',
        card: '3',
        text: 'O provedor de pagamentos guarda o cartão. A gente só adiciona um botão.',
      },
      {
        name: 'Pål',
        card: '13',
        text: 'Guardamos os números dos cartões nós mesmos, criptografados e auditados.',
      },
    ],
  },
  hidden: {
    legend: 'Como a rodada começa',
    hidden: 'Ninguém disse um número',
    said: 'Mara disse 5',
    hiddenResult: 'De 3 a 13. Duas pessoas têm algo a explicar.',
    saidResult: 'De 5 a 8. Parece que todos concordam.',
    note: 'Um exemplo com votos inventados.',
  },
  wheel: {
    label: 'Resposta mediana depois de dois números na roda',
    stopped: 'Roda',
    answer: 'Mediana',
    note: 'Dois grupos, dois números na roda',
    source: 'Tversky e Kahneman, 1974.',
    groups: [
      { number: 10, answer: 25 },
      { number: 65, answer: 45 },
    ],
  },
  agreement: {
    label: 'Rodadas em que todos escolheram a mesma carta, por número de votantes',
    voters: '{from} a {to}',
  },
  cards: {
    label: 'Com que frequência cada carta Fibonacci foi escolhida',
    note: 'Com que frequência cada carta foi escolhida, em {votes} votos',
  },
  period: 'Nossas próprias salas, {period}.',
  periodSpan: 'de {from} a {to}',
  dates: {
    label: 'Pontos restantes após cada sprint, no ritmo recente mais lento e no mais rápido',
    left: 'Faltam {points} pontos',
    fast: '{points} por sprint',
    slow: '{points} por sprint',
    sprint: 'Sprint {number}',
    range: 'Pronto na sprint {from} ou {to}',
    note: 'Um exemplo.',
    points: 84,
    slowest: 18,
    fastest: 24,
  },
  sheet: {
    title: 'Planning poker, primeira sessão',
    box: '☐',
    copy: 'Copiar a folha',
    copied: 'Copiada',
  },
  start: {
    title: 'Sua sala',
    text: 'Abra uma e cole o link no mesmo convite.',
  },
  questions: 'Perguntas',
}
